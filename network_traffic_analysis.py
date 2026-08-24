#!/usr/bin/env python3
"""Generate and analyze a deterministic synthetic network-traffic data set.

The script deliberately uses only Python's standard library.  Besides writing the
samples to CSV, it produces a self-contained SVG histogram which can be opened in
any modern browser.
"""

from __future__ import annotations

import argparse
import csv
import math
import random
import statistics
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Sequence


@dataclass(frozen=True)
class TrafficSample:
    timestamp: datetime
    inbound_mbps: float
    outbound_mbps: float

    @property
    def total_mbps(self) -> float:
        return self.inbound_mbps + self.outbound_mbps


def generate_traffic(sample_count: int, interval_seconds: int, seed: int) -> list[TrafficSample]:
    """Return realistic-looking traffic containing a daily cycle and bursts."""
    if sample_count < 2:
        raise ValueError("sample_count must be at least 2")
    if interval_seconds <= 0:
        raise ValueError("interval_seconds must be positive")

    rng = random.Random(seed)
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    samples: list[TrafficSample] = []
    samples_per_day = 86_400 / interval_seconds

    for index in range(sample_count):
        # The sinusoid models busier daytime traffic. Occasional bursts model
        # backups, downloads, or other short-lived heavy transfers.
        phase = 2 * math.pi * (index / samples_per_day - 0.25)
        daily_load = 0.75 + 0.25 * math.sin(phase)
        burst = rng.uniform(35, 90) if rng.random() < 0.045 else 0.0
        inbound = max(0.1, rng.gauss(72 * daily_load, 10) + burst)
        outbound = max(0.1, rng.gauss(28 * daily_load, 6) + burst * 0.22)
        samples.append(TrafficSample(start + timedelta(seconds=index * interval_seconds), inbound, outbound))
    return samples


def percentile(values: Sequence[float], percent: float) -> float:
    """Calculate a percentile using linear interpolation between closest ranks."""
    ordered = sorted(values)
    position = (len(ordered) - 1) * percent / 100
    lower = math.floor(position)
    upper = math.ceil(position)
    if lower == upper:
        return ordered[lower]
    return ordered[lower] + (ordered[upper] - ordered[lower]) * (position - lower)


def analyze(samples: Sequence[TrafficSample], interval_seconds: int) -> dict[str, float]:
    totals = [sample.total_mbps for sample in samples]
    # Mbps * seconds / 8,000 converts megabits to decimal gigabytes.
    transferred_gb = sum(totals) * interval_seconds / 8_000
    return {
        "minimum_mbps": min(totals),
        "maximum_mbps": max(totals),
        "mean_mbps": statistics.fmean(totals),
        "median_mbps": statistics.median(totals),
        "stdev_mbps": statistics.stdev(totals),
        "p95_mbps": percentile(totals, 95),
        "transferred_gb": transferred_gb,
    }


def write_csv(samples: Sequence[TrafficSample], path: Path) -> None:
    with path.open("w", newline="", encoding="utf-8") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(("timestamp_utc", "inbound_mbps", "outbound_mbps", "total_mbps"))
        for sample in samples:
            writer.writerow((sample.timestamp.isoformat(), *(f"{value:.3f}" for value in (
                sample.inbound_mbps, sample.outbound_mbps, sample.total_mbps
            ))))


def write_histogram(values: Sequence[float], path: Path, bin_count: int = 16) -> None:
    """Write an SVG histogram without requiring a plotting dependency."""
    low, high = min(values), max(values)
    width = (high - low) / bin_count or 1
    counts = [0] * bin_count
    for value in values:
        counts[min(int((value - low) / width), bin_count - 1)] += 1

    canvas_width, canvas_height = 900, 520
    left, top, plot_width, plot_height = 80, 45, 780, 390
    bar_width = plot_width / bin_count
    max_count = max(counts)
    bars = []
    for index, count in enumerate(counts):
        height = plot_height * count / max_count
        x = left + index * bar_width + 2
        y = top + plot_height - height
        bars.append(
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{bar_width - 4:.1f}" '
            f'height="{height:.1f}" fill="#2878b5"><title>{count} samples</title></rect>'
        )

    labels = []
    for index in range(0, bin_count + 1, 2):
        x = left + index * bar_width
        labels.append(f'<text x="{x:.1f}" y="462" text-anchor="middle">{low + index * width:.0f}</text>')
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{canvas_width}" height="{canvas_height}" viewBox="0 0 {canvas_width} {canvas_height}">
<rect width="100%" height="100%" fill="white"/>
<style>text {{ font: 14px sans-serif; fill: #222 }} .title {{ font-size: 22px; font-weight: bold }}</style>
<text x="450" y="28" text-anchor="middle" class="title">Total bandwidth distribution</text>
<line x1="{left}" y1="{top}" x2="{left}" y2="{top + plot_height}" stroke="#333"/>
<line x1="{left}" y1="{top + plot_height}" x2="{left + plot_width}" y2="{top + plot_height}" stroke="#333"/>
{''.join(bars)}
{''.join(labels)}
<text x="450" y="500" text-anchor="middle">Total bandwidth (Mbps)</text>
<text x="20" y="240" text-anchor="middle" transform="rotate(-90 20 240)">Number of samples (max {max_count})</text>
</svg>'''
    path.write_text(svg, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--samples", type=int, default=288, help="number of samples (default: 288)")
    parser.add_argument("--interval", type=int, default=300, help="seconds between samples (default: 300)")
    parser.add_argument("--seed", type=int, default=42, help="random seed (default: 42)")
    parser.add_argument("--output-dir", type=Path, default=Path("output"))
    args = parser.parse_args()

    args.output_dir.mkdir(parents=True, exist_ok=True)
    samples = generate_traffic(args.samples, args.interval, args.seed)
    stats = analyze(samples, args.interval)
    csv_path = args.output_dir / "network_traffic.csv"
    chart_path = args.output_dir / "bandwidth_distribution.svg"
    write_csv(samples, csv_path)
    write_histogram([sample.total_mbps for sample in samples], chart_path)

    print("Network traffic analysis")
    print(f"Samples             : {len(samples)}")
    print(f"Minimum bandwidth   : {stats['minimum_mbps']:.2f} Mbps")
    print(f"Maximum bandwidth   : {stats['maximum_mbps']:.2f} Mbps")
    print(f"Mean bandwidth      : {stats['mean_mbps']:.2f} Mbps")
    print(f"Median bandwidth    : {stats['median_mbps']:.2f} Mbps")
    print(f"Standard deviation  : {stats['stdev_mbps']:.2f} Mbps")
    print(f"95th percentile     : {stats['p95_mbps']:.2f} Mbps")
    print(f"Estimated transfer  : {stats['transferred_gb']:.2f} GB")
    print(f"CSV data             : {csv_path}")
    print(f"Distribution chart   : {chart_path}")


if __name__ == "__main__":
    main()
