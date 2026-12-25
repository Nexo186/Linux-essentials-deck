/* Linux Lab · the virtual machine state: the file tree plus the users and groups.
   The terminal and the file manager share it; every change is announced with onChange, so both sides always agree.
   Permissions follow Linux: owner / group / others, r w x; root may do anything. */
(function () {
  const HOME = "/home/student";
  let USER = "student";                       /* who is running the current command ("root" during sudo) */
  const now = () => Date.now();

  function dir(name, kids, extra) {
    const d = { type: "dir", name, mode: "rwxr-xr-x", owner: USER, group: USER, mtime: now(), kids: {} };
    (kids || []).forEach(k => { d.kids[k.name] = k; });
    return Object.assign(d, extra || {});
  }
  function file(name, content, extra) {
    return Object.assign({ type: "file", name, mode: "rw-r--r--", owner: USER, group: USER, mtime: now(), content: content || "" }, extra || {});
  }
  const R = { owner: "root", group: "root" };
  const sys = (n, k, extra) => dir(n, k, Object.assign({}, R, extra));
  const sysf = (n, c, extra) => file(n, c, Object.assign({}, R, extra));
  const bin = n => sysf(n, "\x7fELF binary", { mode: "rwxr-xr-x", exec: true });

  /* ---------- users and groups (what /etc/passwd and /etc/group show) ---------- */
  function seedAccounts() {
    return {
      users: [
        { name: "root", uid: 0, gid: 0, home: "/root", shell: "/bin/bash", gecos: "root", pass: "123" },
        { name: "student", uid: 1000, gid: 1000, home: HOME, shell: "/bin/bash", gecos: "Student", pass: "123", admin: true }
      ],
      groups: [
        { name: "root", gid: 0, members: [] }, { name: "sudo", gid: 27, members: ["student"] },
        { name: "users", gid: 100, members: [] }, { name: "student", gid: 1000, members: [] }
      ]
    };
  }
  let acc = seedAccounts();

  /* The starting machine: an Ubuntu-like tree and a student home folder with something in it to explore. */
  function seed() {
    return sys("", [
      sys("bin", ["bash", "cat", "cp", "echo", "ls", "mkdir", "mv", "nano", "pwd", "rm", "tar", "touch"].map(bin)),
      sys("boot", [sysf("vmlinuz-6.8.0-45-generic", "")]),
      sys("dev", []),
      sys("etc", [
        sysf("hostname", "linux-lab\n"),
        sysf("os-release", 'PRETTY_NAME="Ubuntu 24.04 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nVERSION="24.04 LTS (Noble Numbat)"\nID=ubuntu\nID_LIKE=debian\nHOME_URL="https://www.ubuntu.com/"\n'),
        sysf("shells", "# /etc/shells: valid login shells\n/bin/sh\n/usr/bin/sh\n/bin/bash\n/usr/bin/bash\n/bin/rbash\n/usr/bin/rbash\n/usr/bin/dash\n/bin/zsh\n/usr/bin/zsh\n"),
        sysf("passwd", "", { gen: "passwd" }),
        sysf("group", "", { gen: "group" }),
        sysf("shadow", "", { gen: "shadow", mode: "rw-r-----", group: "shadow" })
      ]),
      sys("home", [
        dir("student", [
          dir("Desktop", [file("welcome.txt", "مرحباً بك في معمل نظم تشغيل Linux.\nكل ما تنفذه بالأوامر يظهر في الواجهة الرسومية، والعكس صحيح.\n")]),
          dir("Documents", [
            file("notes.txt", "Linux is a free and open-source operating system.\nThe terminal gives you full control of the system.\n"),
            file("todo.txt", "1. learn pwd\n2. learn ls\n3. learn cd\n"),
            dir("college", [file("schedule.txt", "Sunday: Linux lab\nTuesday: Networks\n")])
          ]),
          dir("Downloads", [file("ubuntu.iso", "", { size: 6114 * 1024 * 1024 })]),
          dir("Music", []),
          dir("Pictures", [file("tux.png", "", { size: 48213 })]),
          dir("Videos", []),
          file(".bashrc", "# ~/.bashrc\nalias ll='ls -l'\n"),
          file(".secret", "عثرت على الملف المخفي. الملفات التي يبدأ اسمها بنقطة (.) مخفية، ويعرضها الأمر ls -a\n")
        ])
      ]),
      sys("root", [sysf("admin-notes.txt", "Only root can read this folder.\nإذا كنت تقرأ هذا السطر فأنت تعمل بصلاحيات root عن طريق sudo.\n", { mode: "rw-------" })], { mode: "rwx------" }),
      sys("tmp", [], { mode: "rwxrwxrwt" }),
      sys("usr", [sys("bin", []), sys("share", [])]),
      sys("var", [sys("log", [sysf("syslog", "Nov  6 09:00:01 linux-lab systemd[1]: Started Linux Lab.\nNov  6 09:00:03 linux-lab kernel: eth0: link up\n")])])
    ]);
  }

  let root = seed();
  const subs = [];
  const emit = ev => subs.forEach(f => f(ev));

  /* "/a/b/../c" relative to cwd → ["a","c"]; "~" is the home folder */
  function parts(path, cwd) {
    path = String(path ?? "");
    if (path === "~" || path.startsWith("~/")) path = HOME + path.slice(1);
    const base = path.startsWith("/") ? [] : split(cwd || HOME);
    path.split("/").forEach(p => {
      if (!p || p === ".") return;
      if (p === "..") base.pop(); else base.push(p);
    });
    return base;
  }
  const split = p => String(p).split("/").filter(Boolean);
  const join = arr => "/" + arr.join("/");
  const abs = (path, cwd) => join(parts(path, cwd));
  function walk(arr) {
    let n = root;
    for (const p of arr) { if (!n || n.type !== "dir") return null; n = n.kids[p]; }
    return n || null;
  }
  const get = (path, cwd) => walk(parts(path, cwd));
  const parentOf = (path, cwd) => { const a = parts(path, cwd); return { dir: walk(a.slice(0, -1)), name: a[a.length - 1], path: join(a) }; };

  class FsError extends Error { constructor(code, path) { super(code); this.code = code; this.path = path; } }
  const MSG = {
    ENOENT: "No such file or directory", ENOTDIR: "Not a directory", EISDIR: "Is a directory", EEXIST: "File exists",
    ENOTEMPTY: "Directory not empty", EACCES: "Permission denied", EINVAL: "Invalid argument", EPERM: "Operation not permitted"
  };

  /* which of the three rwx sets applies to the current user: 0 owner, 3 group, 6 others */
  const inGroup = (u, g) => { const gr = acc.groups.find(x => x.name === g); const us = acc.users.find(x => x.name === u); return !!gr && (gr.members.includes(u) || (us && us.gid === gr.gid)); };
  const slot = n => n.owner === USER ? 0 : inGroup(USER, n.group) ? 3 : 6;
  const can = (n, bit) => !!n && (USER === "root" ? (bit !== 2 || n.type === "dir" || /x/.test(n.mode)) : n.mode[slot(n) + bit] !== "-");
  const canRead = n => can(n, 0), canWrite = n => can(n, 1), canExec = n => can(n, 2);

  function size(n) {
    if (n.type === "dir") return 4096;
    if (n.gen) return genText(n.gen).length;
    return n.size != null ? n.size : new TextEncoder().encode(n.content || "").length;
  }
  function genText(kind) {
    if (kind === "passwd") return acc.users.map(u => `${u.name}:x:${u.uid}:${u.gid}:${u.gecos || ""}:${u.home}:${u.shell}`).join("\n") + "\n";
    if (kind === "group") return acc.groups.map(g => `${g.name}:x:${g.gid}:${g.members.join(",")}`).join("\n") + "\n";
    if (kind === "shadow") return acc.users.map(u => `${u.name}:${u.pass ? "$y$j9T$" + btoa(u.name + u.pass).slice(0, 12) : "!"}:20033:0:99999:7:::`).join("\n") + "\n";
    return "";
  }

  /* modes: "rwxr-xr-x" ↔ 755 */
  const toNum = m => [0, 3, 6].map(i => (m[i] !== "-" ? 4 : 0) + (m[i + 1] !== "-" ? 2 : 0) + (m[i + 2] !== "-" ? 1 : 0)).join("");
  const fromNum = s => String(s).split("").map(d => { d = +d; return (d & 4 ? "r" : "-") + (d & 2 ? "w" : "-") + (d & 1 ? "x" : "-"); }).join("");
  /* "u+x", "g-w", "ugo+r", "a=rw", "u+x,g-w" applied to a mode string */
  function applySymbolic(mode, spec) {
    let m = mode.split("");
    for (const part of spec.split(",")) {
      const mm = /^([ugoa]*)([+\-=])([rwx]*)$/i.exec(part.trim());
      if (!mm) return null;
      let who = mm[1].toLowerCase() || "a"; if (who.includes("a")) who = "ugo";
      const op = mm[2], perms = mm[3].toLowerCase();
      for (const w of who) {
        const base = { u: 0, g: 3, o: 6 }[w];
        "rwx".split("").forEach((p, i) => {
          const has = perms.includes(p);
          if (op === "+" && has) m[base + i] = p;
          if (op === "-" && has) m[base + i] = "-";
          if (op === "=") m[base + i] = has ? p : "-";
        });
      }
    }
    return m.join("");
  }

  const api = {
    HOME, MSG, FsError,
    get USER() { return USER; }, setUser(u) { USER = u; },
    parts, abs, split, join, get, parentOf, size, canRead, canWrite, canExec, toNum, fromNum, applySymbolic, genText,
    accounts: () => acc,
    user: name => acc.users.find(u => u.name === name),
    group: name => acc.groups.find(g => g.name === name),
    groupsOf: name => { const u = acc.users.find(x => x.name === name); if (!u) return []; const prim = acc.groups.find(g => g.gid === u.gid); return [prim ? prim.name : String(u.gid)].concat(acc.groups.filter(g => g.members.includes(name) && g !== prim).map(g => g.name)); },
    root: () => root,
    onChange(f) { subs.push(f); },
    isDir: (p, cwd) => { const n = get(p, cwd); return !!n && n.type === "dir"; },
    exists: (p, cwd) => !!get(p, cwd),
    list(path, cwd, hidden) {
      const n = get(path, cwd);
      if (!n) throw new FsError("ENOENT", path);
      if (n.type !== "dir") return [n];
      if (!canRead(n)) throw new FsError("EACCES", path);
      return Object.values(n.kids).filter(k => hidden || !k.name.startsWith(".")).sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
    },
    mkdir(path, cwd, opts) {
      const a = parts(path, cwd);
      if (opts && opts.p) {
        let n = root; const made = [];
        a.forEach((p, i) => {
          if (n.type !== "dir") throw new FsError("ENOTDIR", path);
          if (!n.kids[p]) { if (!canWrite(n)) throw new FsError("EACCES", path); n.kids[p] = dir(p); n.mtime = now(); made.push(join(a.slice(0, i + 1))); }
          n = n.kids[p];
        });
        made.forEach(m => emit({ op: "add", path: m, kind: "dir" }));
        return made;
      }
      const { dir: d, name } = parentOf(path, cwd);
      if (!d) throw new FsError("ENOENT", path);
      if (d.type !== "dir") throw new FsError("ENOTDIR", path);
      if (d.kids[name]) throw new FsError("EEXIST", path);
      if (!canWrite(d)) throw new FsError("EACCES", path);
      d.kids[name] = dir(name); d.mtime = now();
      emit({ op: "add", path: join(a), kind: "dir" });
      return [join(a)];
    },
    touch(path, cwd) {
      const { dir: d, name, path: full } = parentOf(path, cwd);
      if (!d) throw new FsError("ENOENT", path);
      if (d.type !== "dir") throw new FsError("ENOTDIR", path);
      if (d.kids[name]) { d.kids[name].mtime = now(); emit({ op: "touch", path: full }); return false; }
      if (!canWrite(d)) throw new FsError("EACCES", path);
      d.kids[name] = file(name); d.mtime = now();
      emit({ op: "add", path: full, kind: "file" });
      return true;
    },
    read(path, cwd) {
      const n = get(path, cwd);
      if (!n) throw new FsError("ENOENT", path);
      if (n.type === "dir") throw new FsError("EISDIR", path);
      if (!canRead(n)) throw new FsError("EACCES", path);
      return n.gen ? genText(n.gen) : n.content || "";
    },
    write(path, cwd, text, append) {
      const { dir: d, name, path: full } = parentOf(path, cwd);
      if (!d) throw new FsError("ENOENT", path);
      if (d.type !== "dir") throw new FsError("ENOTDIR", path);
      const ex = d.kids[name];
      if (ex && ex.type === "dir") throw new FsError("EISDIR", path);
      if (ex ? !canWrite(ex) : !canWrite(d)) throw new FsError("EACCES", path);
      if (ex) { ex.content = append ? (ex.content || "") + text : text; delete ex.size; ex.mtime = now(); emit({ op: "write", path: full }); }
      else { d.kids[name] = file(name, text); d.mtime = now(); emit({ op: "add", path: full, kind: "file" }); }
    },
    remove(path, cwd, opts) {
      const { dir: d, name, path: full } = parentOf(path, cwd);
      const n = d && d.type === "dir" ? d.kids[name] : null;
      if (!n) throw new FsError("ENOENT", path);
      if (full === "/") throw new FsError("EACCES", path);
      if (opts && opts.dirOnly && n.type !== "dir") throw new FsError("ENOTDIR", path);
      if (opts && opts.dirOnly && Object.keys(n.kids).length) throw new FsError("ENOTEMPTY", path);
      if (n.type === "dir" && !(opts && opts.r)) throw new FsError("EISDIR", path);
      if (!canWrite(d)) throw new FsError("EACCES", path);
      delete d.kids[name]; d.mtime = now();
      emit({ op: "remove", path: full, kind: n.type });
    },
    copy(src, dst, cwd, opts) {
      const s = get(src, cwd);
      if (!s) throw new FsError("ENOENT", src);
      if (s.type === "dir" && !(opts && opts.r)) throw new FsError("EISDIR", src);
      if (!canRead(s)) throw new FsError("EACCES", src);
      let target = parentOf(dst, cwd);
      const dn = get(dst, cwd);
      if (dn && dn.type === "dir") target = { dir: dn, name: s.name, path: join(parts(dst, cwd).concat(s.name)) };
      if (!target.dir || target.dir.type !== "dir") throw new FsError("ENOENT", dst);
      if (!canWrite(target.dir)) throw new FsError("EACCES", dst);
      if ((target.path + "/").startsWith(abs(src, cwd) + "/")) throw new FsError("EINVAL", dst);
      const clone = JSON.parse(JSON.stringify(s));
      clone.name = target.name; clone.mtime = now(); clone.owner = USER; clone.group = USER;
      target.dir.kids[target.name] = clone; target.dir.mtime = now();
      emit({ op: "add", path: target.path, kind: s.type });
      return target.path;
    },
    move(src, dst, cwd) {
      const sp = parentOf(src, cwd);
      const s = sp.dir && sp.dir.type === "dir" ? sp.dir.kids[sp.name] : null;
      if (!s) throw new FsError("ENOENT", src);
      let target = parentOf(dst, cwd);
      const dn = get(dst, cwd);
      if (dn && dn.type === "dir") target = { dir: dn, name: s.name, path: join(parts(dst, cwd).concat(s.name)) };
      if (!target.dir || target.dir.type !== "dir") throw new FsError("ENOENT", dst);
      if (target.path === sp.path) return target.path;
      if ((target.path + "/").startsWith(sp.path + "/")) throw new FsError("EINVAL", dst);
      if (!canWrite(sp.dir) || !canWrite(target.dir)) throw new FsError("EACCES", src);
      const ex = target.dir.kids[target.name];
      if (ex && ex.type === "dir" && s.type !== "dir") throw new FsError("EISDIR", dst);
      delete sp.dir.kids[sp.name];
      s.name = target.name; s.mtime = now();
      target.dir.kids[target.name] = s;
      emit({ op: "move", from: sp.path, path: target.path, kind: s.type });
      return target.path;
    },
    chmod(path, cwd, spec) {
      const n = get(path, cwd);
      if (!n) throw new FsError("ENOENT", path);
      if (USER !== "root" && n.owner !== USER) throw new FsError("EPERM", path);
      const m = /^[0-7]{3}$/.test(spec) ? fromNum(spec) : applySymbolic(n.mode, spec);
      if (!m) throw new FsError("EINVAL", spec);
      const before = n.mode; n.mode = m; n.mtime = now();
      emit({ op: "chmod", path: abs(path, cwd) });
      return { before, after: m };
    },
    chown(path, cwd, owner, group) {
      const n = get(path, cwd);
      if (!n) throw new FsError("ENOENT", path);
      if (USER !== "root") throw new FsError("EPERM", path);
      if (owner) n.owner = owner; if (group) n.group = group;
      emit({ op: "chown", path: abs(path, cwd) });
    },
    /* accounts: the user-management commands change these, then the GUI Settings page re-reads them */
    addUser(name, o) {
      const uid = Math.max(...acc.users.map(u => u.uid).filter(u => u < 60000), 999) + 1;
      let gid = uid;
      while (!o.group && acc.groups.some(g => g.gid === gid)) gid++;   /* like useradd: the user's own group takes the uid when it is free */
      if (o.group) gid = acc.groups.find(g => g.name === o.group).gid;
      else acc.groups.push({ name, gid, members: [] });
      acc.users.push({ name, uid, gid, home: "/home/" + name, shell: o.shell || "/bin/sh", gecos: "", pass: null });
      if (o.home) {
        const h = root.kids.home;
        h.kids[name] = dir(name, [file(".bashrc", "# ~/.bashrc\n"), file(".profile", "# ~/.profile\n")], { owner: name, group: o.group || name, mode: "rwxr-x---" });
        Object.values(h.kids[name].kids).forEach(k => { k.owner = name; k.group = o.group || name; });
        emit({ op: "add", path: "/home/" + name, kind: "dir" });
      }
      emit({ op: "accounts" });
    },
    delUser(name, withHome) {
      acc.users = acc.users.filter(u => u.name !== name);
      acc.groups.forEach(g => { g.members = g.members.filter(m => m !== name); });
      const own = acc.groups.find(g => g.name === name);
      if (own && !acc.users.some(u => u.gid === own.gid)) acc.groups = acc.groups.filter(g => g !== own);
      if (withHome && root.kids.home.kids[name]) { delete root.kids.home.kids[name]; emit({ op: "remove", path: "/home/" + name, kind: "dir" }); }
      emit({ op: "accounts" });
    },
    addGroup(name) { const gid = Math.max(...acc.groups.map(g => g.gid).filter(g => g < 60000), 999) + 1; acc.groups.push({ name, gid, members: [] }); emit({ op: "accounts" }); return gid; },
    delGroup(name) { acc.groups = acc.groups.filter(g => g.name !== name); emit({ op: "accounts" }); },
    setPass(name, pw) { const u = acc.users.find(x => x.name === name); if (u) { u.pass = pw; emit({ op: "accounts" }); } },
    joinGroup(user, group) { const g = acc.groups.find(x => x.name === group); if (g && !g.members.includes(user)) g.members.push(user); emit({ op: "accounts" }); },
    leaveGroup(user, group) { const g = acc.groups.find(x => x.name === group); if (g) g.members = g.members.filter(m => m !== user); emit({ op: "accounts" }); },
    /* a level can put its own files on the machine: { "~/Library/Books/python.pdf": "text", "~/Logs": null } (null = folder) */
    plant(spec, extra) {
      Object.entries(spec).forEach(([p, content]) => {
        const a = parts(p, HOME);
        let n = root;
        a.forEach((seg, i) => {
          const last = i === a.length - 1;
          if (!n.kids[seg]) n.kids[seg] = last && content !== null ? file(seg, content) : dir(seg);
          n = n.kids[seg];
        });
        if (extra && extra[p]) Object.assign(n, extra[p]);
      });
      emit({ op: "reset" });
    },
    glob(word, cwd) {
      if (!/[*?[]/.test(word)) return [word];
      const slash = word.lastIndexOf("/");
      const head = slash >= 0 ? word.slice(0, slash + 1) : "", pat = word.slice(slash + 1);
      const d = get(head || ".", cwd);
      if (!d || d.type !== "dir") return [word];
      const re = new RegExp("^" + pat.replace(/[.+^${}()|\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$");
      const hits = Object.keys(d.kids).filter(n => re.test(n) && (pat.startsWith(".") || !n.startsWith("."))).sort();
      return hits.length ? hits.map(n => head + n) : [word];
    },
    save() { return JSON.stringify({ root, acc }); },
    load(json) { try { const o = JSON.parse(json); if (!o.root) return false; root = o.root; acc = o.acc || seedAccounts(); emit({ op: "reset" }); return true; } catch (e) { return false; } },
    reset() { root = seed(); acc = seedAccounts(); emit({ op: "reset" }); }
  };
  window.VFS = api;
})();
