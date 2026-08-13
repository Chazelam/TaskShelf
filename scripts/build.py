import json
import re
from pathlib import Path


CONTENT_DIR = Path("content")
DATA_DIR = Path("data")


def parse_task(block: str):
    lines = block.strip().splitlines()

    if not lines:
        return None

    match = re.match(r"### Задача (\d+)\. (.+)", lines[0])

    if not match:
        return None

    task_id = int(match.group(1))
    title = match.group(2)

    content = "\n".join(lines[1:]).strip()

    hint_match = re.search(
        r"\*\*Подсказка:\*\*\s*(.*)",
        content,
        flags=re.DOTALL,
    )

    hint = None

    if hint_match:
        hint = hint_match.group(1).strip()
        content = content[:hint_match.start()].strip()

    return {
        "id": task_id,
        "title": title,
        "text": content,
        "hint": hint,
    }


def parse_file(path: Path):
    text = path.read_text(encoding="utf-8")

    lines = text.splitlines()

    title = lines[0].removeprefix("# ").strip()

    blocks = re.split(r"\n---+\n", text)

    tasks = []

    for block in blocks[1:]:
        task = parse_task(block)

        if task:
            tasks.append(task)

    return {
        "id": path.stem,
        "title": title,
        "tasks": tasks,
    }


def build():
    DATA_DIR.mkdir(exist_ok=True)

    for path in CONTENT_DIR.rglob("*.md"):
        relative_path = path.relative_to(CONTENT_DIR)

        output_path = (
            DATA_DIR
            / relative_path.parent
            / f"{relative_path.stem}.json"
        )

        output_path.parent.mkdir(
            parents=True,
            exist_ok=True,
        )

        data = parse_file(path)

        output_path.write_text(
            json.dumps(
                data,
                ensure_ascii=False,
                indent=2,
            ),
            encoding="utf-8",
        )

        print(f"{path} -> {output_path}")


if __name__ == "__main__":
    build()