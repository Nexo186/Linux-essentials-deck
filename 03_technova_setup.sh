#!/bin/bash
# 03_technova_setup.sh — Linux Course Project, Bash Automation bonus (TechNova Solutions)
# Creates departments (groups), employees (users), department folders,
# permissions and a backup of the Finance files.
# Run:  sudo bash 03_technova_setup.sh

# ---------- 0) must run as root (sudo) ----------
if [ "$(whoami)" != "root" ]; then
    echo "Please run with sudo: sudo bash $0"
    exit 1
fi

company="/company"
password="Tech@123"

# ---------- 1) functions ----------
create_group() {
    local group="$1"
    if grep -q "^$group:" /etc/group; then
        echo "  [=] group $group already exists"
    else
        groupadd "$group"
        echo "  [+] group $group created"
    fi
}

create_employee() {
    local username="$1"
    local group="$2"
    if grep -q "^$username:" /etc/passwd; then
        echo "  [=] user $username already exists"
    else
        useradd -m -s /bin/bash "$username"
        echo "$username:$password" | chpasswd
        echo "  [+] user $username created"
    fi
    usermod -aG "$group" "$username"
}

create_department_folder() {
    local group="$1"
    mkdir -p "$company/$group"
    echo "Welcome to the $group department" > "$company/$group/README.txt"
    chown -R root:"$group" "$company/$group"   # owner root, group = the department
    chmod 770 "$company/$group"                # rwx user, rwx group, --- others
    echo "  [+] folder $company/$group  (770, group $group)"
}

setup_all() {
    echo "1) Groups (departments)"
    for group in IT HR Finance Marketing; do
        create_group "$group"
    done

    echo "2) Users (employees)"
    create_employee ahmed   IT
    create_employee sara    IT
    create_employee mona    HR
    create_employee karim   Finance
    create_employee omar    Finance
    create_employee nour    Marketing

    echo "3) Department folders and permissions"
    for group in IT HR Finance Marketing; do
        create_department_folder "$group"
    done

    echo "4) Shared folder: everyone reads, only IT writes"
    mkdir -p "$company/Public"
    chown root:IT "$company/Public"
    chmod 775 "$company/Public"
}

backup_finance() {
    mkdir -p /backup
    backup="/backup/finance-$(date +%Y%m%d-%H%M%S).tar.gz"
    tar -czf "$backup" "$company/Finance"
    echo "  [+] backup created: $backup"
}

show_report() {
    echo "---- /etc/group (departments) ----"
    grep -E "^(IT|HR|Finance|Marketing):" /etc/group
    echo "---- groups of each employee ----"
    for username in ahmed sara mona karim omar nour; do
        groups "$username"
    done
    echo "---- folders ----"
    ls -l "$company"
}

# ---------- 2) menu ----------
echo "TechNova Solutions — Linux setup"
echo "1) Setup everything"
echo "2) Backup Finance files"
echo "3) Show report"
read -p "Choose: " choice

case "$choice" in
    1) setup_all ;;
    2) backup_finance ;;
    3) show_report ;;
    *) echo "Invalid choice" ; exit 1 ;;
esac

echo "Done (exit status: $?)"
