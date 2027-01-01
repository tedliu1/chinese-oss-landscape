"""Compare public GitHub files with the reviewed baseline. No map or baseline writes."""
import argparse
import json
import re
from pathlib import Path
from urllib.request import urlopen

BASE = Path(__file__).with_name("source-baseline.json")


def fetch(key):
    owner, repo, path = key.split("/")
    if not all(re.fullmatch(r"[\w.-]+", x) and x not in (".", "..") for x in (owner, repo, path)):
        raise ValueError("invalid source")
    url = f"https://api.github.com/repos/{owner}/{repo}/contents/{path}"
    with urlopen(url, timeout=10) as reply:
        data = json.loads(reply.read(2500000))
    if data.get("type") != "file":
        raise ValueError("unexpected resource")
    return data["sha"]


def compare(baseline, read):
    report = dict(checked=len(baseline), unchanged=0, review=[], failures=[])
    for key, before in sorted(baseline.items()):
        repo, path = key.rsplit("/", 1)
        link = f"https://github.com/{repo}/blob/HEAD/{path}"
        try:
            after = read(key)
            if not isinstance(after, str) or not re.fullmatch("[0-9a-f]{40}", after):
                raise ValueError("invalid blob SHA")
        except (KeyError, OSError, ValueError, TypeError) as err:
            report["failures"].append(dict(source=key, url=link, error=str(err)[:160]))
            continue
        if before == after:
            report["unchanged"] += 1
        else:
            report["review"].append(dict(source=key, url=link, previous=before, observed=after))
    return report


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--observations", type=Path, help="offline replay of GitHub file SHAs")
    args = cli.parse_args()
    reader = json.loads(args.observations.read_text()).__getitem__ if args.observations else fetch
    report = compare(json.loads(BASE.read_text()), reader)
    print(json.dumps(report, indent=2, ensure_ascii=False))
    raise SystemExit(2 if report["failures"] else 0)
