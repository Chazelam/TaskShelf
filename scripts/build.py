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


def parse_topic(path: Path):
    text = path.read_text(encoding="utf-8").strip()

    lines = text.splitlines()

    if not lines:
        raise ValueError(f"Файл пустой: {path}")

    if not lines[0].startswith("# "):
        raise ValueError(
            f"В файле {path} отсутствует заголовок темы "
            f"в формате '# Название темы'"
        )

    title = lines[0][2:].strip()

    # Убираем заголовок темы
    content = "\n".join(lines[1:]).strip()

    # Разделяем задачи
    blocks = re.split(r"\n---+\n", content)

    tasks = []

    for block in blocks:
        task = parse_task(block)

        if task:
            tasks.append(task)

    return {
        "id": path.stem,
        "title": title,
        "tasks": tasks,
    }


def build():
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    subjects = []

    for subject_dir in sorted(CONTENT_DIR.iterdir()):

        if not subject_dir.is_dir():
            continue

        subject = {
            "id": subject_dir.name,
            "title": subject_dir.name,
            "topics": [],
        }

        for path in sorted(subject_dir.glob("*.md")):

            topic = parse_topic(path)

            output_path = (
                DATA_DIR
                / subject_dir.name
                / f"{path.stem}.json"
            )

            output_path.parent.mkdir(
                parents=True,
                exist_ok=True,
            )

            output_path.write_text(
                json.dumps(
                    topic,
                    ensure_ascii=False,
                    indent=2,
                ),
                encoding="utf-8",
            )

            subject["topics"].append({
                "id": topic["id"],
                "title": topic["title"],
                "file": str(output_path),
            })

            print(f"{path} -> {output_path}")

        if subject["topics"]:
            subjects.append(subject)

    index = {
        "subjects": subjects
    }

    index_path = DATA_DIR / "index.json"

    index_path.write_text(
        json.dumps(
            index,
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    print(f"\nGenerated: {index_path}")


if __name__ == "__main__":
    build()