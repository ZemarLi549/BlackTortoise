from __future__ import annotations

import argparse
import hashlib
import json
import time
from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterable

import requests
from bs4 import BeautifulSoup


@dataclass
class Article:
    source_type: str
    source_id: str
    url: str
    title: str
    author: str
    published_at: str
    content: str
    fetched_at: str


def load_urls(path: Path) -> list[str]:
    return [line.strip() for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]


def extract_text(html: str) -> tuple[str, str, str, str]:
    soup = BeautifulSoup(html, "html.parser")
    title = (soup.title.string or "").strip() if soup.title else ""

    author = ""
    author_tag = soup.find(attrs={"id": "js_name"}) or soup.find("meta", attrs={"name": "author"})
    if author_tag:
        author = author_tag.get_text(strip=True) if hasattr(author_tag, "get_text") else author_tag.get("content", "")

    publish = ""
    publish_tag = soup.find(attrs={"id": "publish_time"}) or soup.find("meta", attrs={"property": "article:published_time"})
    if publish_tag:
        publish = publish_tag.get_text(strip=True) if hasattr(publish_tag, "get_text") else publish_tag.get("content", "")

    paragraphs = soup.find_all("p")
    content = "\n".join([p.get_text(" ", strip=True) for p in paragraphs if p.get_text(strip=True)])
    return title, author, publish, content


def collect(urls: Iterable[str], sleep_seconds: float = 1.5) -> list[Article]:
    rows: list[Article] = []
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
        )
    }
    for url in urls:
        try:
            resp = requests.get(url, headers=headers, timeout=20)
            resp.raise_for_status()
            title, author, publish, content = extract_text(resp.text)
            source_id = hashlib.sha1(url.encode("utf-8")).hexdigest()
            rows.append(
                Article(
                    source_type="wechat",
                    source_id=source_id,
                    url=url,
                    title=title,
                    author=author,
                    published_at=publish,
                    content=content[:8000],
                    fetched_at=datetime.now(timezone.utc).isoformat(),
                )
            )
            time.sleep(sleep_seconds)
        except Exception as exc:  # noqa: BLE001
            print(f"[WARN] collect failed: {url} -> {exc}")
    return rows


def dump_jsonl(rows: list[Article], output: Path) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open("w", encoding="utf-8") as f:
        for row in rows:
            f.write(json.dumps(asdict(row), ensure_ascii=False) + "\n")


def main() -> None:
    parser = argparse.ArgumentParser(description="Collect WeChat articles from a URL list.")
    parser.add_argument("--url-file", required=True, type=Path, help="UTF-8 text file, one url per line.")
    parser.add_argument("--output", required=True, type=Path, help="JSONL output path.")
    args = parser.parse_args()

    urls = load_urls(args.url_file)
    rows = collect(urls)
    dump_jsonl(rows, args.output)
    print(f"[INFO] done: {len(rows)} articles -> {args.output}")


if __name__ == "__main__":
    main()
