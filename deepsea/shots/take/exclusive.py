"""Start a Blender daemon if at most one other is running, or leave all sessions untouched."""
from pathlib import Path
import subprocess,sys,json,fcntl
HERE=Path(__file__).resolve().parent

def start(session):
    with (HERE/'.startup.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX)
        active=json.loads(subprocess.check_output(['ba','daemon','list']))['sessions']
        names=', '.join(s['session_id'] for s in active)
        # The client allows two sessions, all artists together.
        if len(active)>1 or any(s['session_id']==session for s in active):
            raise SystemExit('Blender is already in use by '+names)
        try:
            subprocess.run([str(HERE.parent.parent/'edit/low.sh'),session],check=True)
        except BaseException:
            active=json.loads(subprocess.check_output(['ba','daemon','list']))['sessions']
            if any(s['session_id']==session for s in active):
                subprocess.run(['ba','--session',session,'session.shutdown'],check=False)
            raise

if __name__=='__main__':start(sys.argv[1])
