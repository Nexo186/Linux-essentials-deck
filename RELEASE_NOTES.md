# Linux Essentials v1.0.0

First release: the interactive bilingual (EN/AR) slide deck, the terminal
lab, the student/backup lab pages, and a new set of runnable demo scripts.

## ⚠️ Run the scripts in a VM or WSL2

> **Do not run the `.sh` files on a production machine or a real server.**
> Run them inside a Linux virtual machine (VirtualBox, VMware, Hyper-V,
> UTM, …) or in **WSL2**. Every script works only inside a sandbox folder
> (`~/linux-essentials-demo/…`) and is safe to delete afterwards, but the
> habit matters: learn dangerous-looking commands in a disposable
> environment first.

## Demo scripts (`scripts/`)

| Script | Covers |
|---|---|
| `00-setup-check.sh` | Verify you're in Linux / WSL before running anything |
| `01-navigation.sh` | `pwd`, `cd` (absolute vs relative), `ls`, `ls -a` |
| `02-files.sh` | `mkdir`, `touch`, `cp`, `cp -r`, `mv`, `cat`, `head`, `tail`, safe `rm -i` |
| `03-search.sh` | `grep`, `grep -n/-c`, `find` |
| `04-pipes-redirection.sh` | `>`, `>>`, `<`, pipes `\|`, chaining `&&` / `\|\|` |
| `05-archives.sh` | `tar -cf/-czf/-tzf/-xzf` |

### Usage (inside the VM / WSL)

```sh
chmod +x scripts/*.sh
./scripts/00-setup-check.sh
./scripts/01-navigation.sh
```

Each script accepts an optional sandbox path:
`./02-files.sh ~/my-demo-dir` (must still contain `linux-essentials-demo`).

### Assignment scripts (repo root, require `sudo`)

These actually administer the system — **VM or WSL2 only**, snapshot your VM first:

| Script | Covers |
|---|---|
| `01_one_user.sh` | Create one user (`useradd`, `passwd`), check `/etc/passwd` |
| `02_users_loop.sh` | Create a group + several users in a `for` loop |
| `03_technova_setup.sh` | TechNova project: departments, employees, `/company` folders & permissions, Finance backup |
| `99_cleanup.sh` | Undo the demo: delete the demo users/groups and `/company`, `/backup` |

## Notes

- Static site only — no build step, no server required (`npx serve .` or any static host).
- Independent educational project; see `README.md` for attribution and trademark notice.
