#!/bin/bash
# 99_cleanup.sh — undo the demo so you can record again
# Run:  sudo bash 99_cleanup.sh
for username in ahmed sara mona karim omar nour; do
    userdel -r "$username" 2>/dev/null && echo "deleted user $username"
done
for group in IT HR Finance Marketing students; do
    groupdel "$group" 2>/dev/null && echo "deleted group $group"
done
rm -rf /company /backup
