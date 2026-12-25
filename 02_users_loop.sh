#!/bin/bash
# 02_users_loop.sh — many users + one group with a for loop (Lecture 9)
# Run:  sudo bash 02_users_loop.sh

group="students"

if grep -q "^$group:" /etc/group; then
    echo "Group $group already exists"
else
    groupadd "$group"
    echo "Group $group created"
fi

for username in ahmed mona omar; do
    if grep -q "^$username:" /etc/passwd; then
        echo "User $username already exists"
    else
        useradd -m -s /bin/bash "$username"
        echo "$username:123" | chpasswd      # password 123 without typing it twice
        echo "User $username created"
    fi
    usermod -aG "$group" "$username"
    groups "$username"
done

# To check
grep "^$group:" /etc/group
