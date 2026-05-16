from __future__ import annotations

import argparse
import json
from pathlib import Path

import psycopg


CREATE_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS news_articles (
    id BIGSERIAL PRIMARY KEY,
    source_type TEXT NOT NULL,
    source_id TEXT NOT NULL UNIQUE,
    url TEXT NOT NULL,
    title TEXT,
    author TEXT,
    published_at TEXT,
    content TEXT,
    fetched_at TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
"""


INSERT_SQL = """
INSERT INTO news_articles
    (source_type, source_id, url, title, author, published_at, content, fetched_at)
VALUES
    (%(source_type)s, %(source_id)s, %(url)s, %(title)s, %(author)s, %(published_at)s, %(content)s, %(fetched_at)s)
ON CONFLICT (source_id) DO NOTHING;
"""


def load_jsonl(path: Path) -> list[dict]:
    rows: list[dict] = []
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        rows.append(json.loads(line))
    return rows


def ingest(dsn: str, rows: list[dict]) -> int:
    with psycopg.connect(dsn) as conn:
        with conn.cursor() as cur:
            cur.execute(CREATE_TABLE_SQL)
            for row in rows:
                cur.execute(INSERT_SQL, row)
        conn.commit()
    return len(rows)


def main() -> None:
    parser = argparse.ArgumentParser(description="Ingest JSONL articles to PostgreSQL.")
    parser.add_argument("--dsn", required=True, help="PostgreSQL DSN")
    parser.add_argument("--input", required=True, type=Path, help="Input JSONL file")
    args = parser.parse_args()

    rows = load_jsonl(args.input)
    count = ingest(args.dsn, rows)
    print(f"[INFO] ingested {count} rows from {args.input}")


if __name__ == "__main__":
    main()
