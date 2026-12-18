"""Local throwaway Postgres. Requires optional pgserver binary distribution."""

from pathlib import Path
import tempfile, os, sys, subprocess, secrets, socket, importlib.util

bin = Path(importlib.util.find_spec("pgserver").origin).parent / "pginstall/bin"
with tempfile.TemporaryDirectory() as d:
    data = Path(d) / "data"
    secret = secrets.token_hex(20)
    password = Path(d) / "pw"
    password.write_text(secret)
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    subprocess.run(
        [
            bin / "initdb",
            "-D",
            data,
            "-E",
            "UTF8",
            "-U",
            "analyst",
            "-A",
            "scram-sha-256",
            "--pwfile",
            password,
        ],
        check=True,
    )
    with (data / "postgresql.conf").open("a") as f:
        f.write(
            f"\nunix_socket_directories=''\nlisten_addresses='127.0.0.1'\nport={port}\n"
        )

    def pg(command):
        subprocess.run(
            [bin / "pg_ctl", "-D", data, "-l", Path(d) / "log", "-w", command],
            check=True,
        )

    pg("start")
    try:
        for _ in range(2):
            subprocess.run(
                [sys.executable, "pipelines/football.py"],
                check=True,
                env={
                    **os.environ,
                    "DATABASE_URL": f"postgresql://analyst:{secret}@127.0.0.1:{port}/postgres",
                },
            )
    finally:
        pg("stop")
