from __future__ import annotations

import argparse
from pathlib import Path

import pandas as pd


def load_price_data(path: Path) -> pd.DataFrame:
    df = pd.read_csv(path)
    required = {"ts", "close"}
    missing = required - set(df.columns)
    if missing:
        raise ValueError(f"missing columns: {missing}")
    return df.sort_values("ts").reset_index(drop=True)


def run_ma_strategy(df: pd.DataFrame, fast: int = 10, slow: int = 30) -> pd.DataFrame:
    out = df.copy()
    out["ma_fast"] = out["close"].rolling(fast).mean()
    out["ma_slow"] = out["close"].rolling(slow).mean()
    out["signal"] = (out["ma_fast"] > out["ma_slow"]).astype(int)
    out["ret"] = out["close"].pct_change().fillna(0.0)
    out["strategy_ret"] = out["ret"] * out["signal"].shift(1).fillna(0)
    out["cum_ret"] = (1 + out["strategy_ret"]).cumprod() - 1
    return out


def summary(df: pd.DataFrame) -> dict:
    total = float(df["cum_ret"].iloc[-1]) if len(df) else 0.0
    vol = float(df["strategy_ret"].std() * (252**0.5))
    sharpe = float(df["strategy_ret"].mean() / (df["strategy_ret"].std() + 1e-9) * (252**0.5))
    return {"total_return": round(total, 4), "annual_vol": round(vol, 4), "sharpe": round(sharpe, 4)}


def main() -> None:
    parser = argparse.ArgumentParser(description="Run basic MA backtest.")
    parser.add_argument("--input", required=True, type=Path, help="CSV with ts, close")
    parser.add_argument("--output", required=True, type=Path, help="Output CSV path")
    args = parser.parse_args()

    df = load_price_data(args.input)
    result = run_ma_strategy(df)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    result.to_csv(args.output, index=False)
    print("[INFO] summary:", summary(result))
    print(f"[INFO] output: {args.output}")


if __name__ == "__main__":
    main()
