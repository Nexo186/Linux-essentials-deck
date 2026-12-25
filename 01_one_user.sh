#!/bin/bash
# 01_one_user.sh — create ONE user, the Lecture 5 way, inside a script (Lecture 7)
# Run:  sudo bash 01_one_user.sh

read -p "Enter the user name: " username

# grep on /etc/passwd = the same file we used in Lecture 5 to check users
if grep -q "^$username:" /etc/passwd; then
    echo "User $username already exists"
else
    useradd -m -s /bin/bash "$username"
    echo "User $username created"
    passwd "$username"
fi

# To check (same as the lecture)
ls /home
grep "^$username:" /etc/passwd
