import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).with_name("upstream-check").resolve()


class UpstreamCheckTests(unittest.TestCase):
    def setUp(self):
        root = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.source = root / "source"
        self.source.mkdir()
        self.env = dict(os.environ, GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM="1",
                        GIT_CONFIG_COUNT="1", FORGE_STACK_ROOT=str(root),
                        GIT_CONFIG_KEY_0=f"url.{self.source.as_uri()}.insteadOf",
                        GIT_CONFIG_VALUE_0="https://github.com/test/source.git")
        self.git("init", "--quiet")
        (self.source / "source.md").write_text("original\n", encoding="utf-8")
        (self.source / "other.md").write_text("unrelated\n", encoding="utf-8")
        self.first = self.commit()
        self.skill = root / "skills/example/SKILL.md"
        self.skill.parent.mkdir(parents=True)
        self.skill.write_text(f"""---
name: example
metadata:
  forged_from:
    - repo: test/source
      path: source.md
      commit: {self.first}
---
""", encoding="utf-8")

    def git(self, *args):
        return subprocess.check_output(
            ["git", "-C", str(self.source), *args], env=self.env, text=True
        ).strip()

    def commit(self):
        self.git("add", ".")
        self.git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.test",
                 "commit", "--quiet", "-m", "fixture commit")
        return self.git("rev-parse", "HEAD")

    def run_check(self, code, *args):
        result = subprocess.run([sys.executable, str(SCRIPT), *args], env=self.env,
                                capture_output=True, text=True)
        self.assertEqual(result.returncode, code, result.stderr)
        return result.stdout

    def test_lists_unchanged_source(self):
        self.assertEqual(json.loads(self.run_check(0)), [{
            "repo": "test/source", "path": "source.md", "from": self.first,
            "to": self.first, "stat": "", "diff": "", "changed": False,
        }])

    def test_compares_old_pin_to_head_only_for_recorded_paths(self):
        (self.source / "source.md").write_text("updated\n", encoding="utf-8")
        (self.source / "other.md").write_text("must not appear\n", encoding="utf-8")
        head = self.commit()
        row, = json.loads(self.run_check(10))
        self.assertEqual((row["from"], row["to"], row["changed"]), (self.first, head, True))
        self.assertIn("1 file changed", row["stat"])
        self.assertIn("-original\n+updated\n", row["diff"])
        self.assertNotIn("other.md", row["stat"] + row["diff"])

    def test_new_head_with_unchanged_tracked_path(self):
        (self.source / "other.md").write_text("updated\n", encoding="utf-8")
        head = self.commit()
        row, = json.loads(self.run_check(0))
        self.assertEqual(row["to"], head)
        self.assertFalse(row["changed"])

    def test_markdown_groups_changed_paths_into_one_card_per_repo(self):
        self.assertEqual(self.run_check(0, "--markdown"), "")
        skill = self.skill.read_text(encoding="utf-8")
        self.skill.write_text(skill.removesuffix("---\n") + f"""    - repo: test/source
      path: other.md
      commit: {self.first}
---
""", encoding="utf-8")
        (self.source / "source.md").write_text("updated\n", encoding="utf-8")
        (self.source / "other.md").write_text("also updated\n", encoding="utf-8")
        head = self.commit()
        card = self.run_check(10, "--markdown")
        self.assertEqual(card.count("\n# ") + card.startswith("# "), 1)
        for text in ("test/source", "source.md", "other.md", self.first, head,
                     "1 file changed", "+updated", "+also updated"):
            self.assertIn(text, card)

    def test_rejects_malformed_pin_without_a_report(self):
        skill = self.skill.read_text(encoding="utf-8")
        self.skill.write_text(skill.replace(self.first, self.first[:-1]), encoding="utf-8")
        self.assertEqual(self.run_check(1), "")
