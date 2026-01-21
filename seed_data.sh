#!/usr/bin/env bash

set -ex

# This is a quickly written helper script to get some data into the database.
# The "http" command is from httpie and is just a friendlier version of curl.

URL=http://localhost:3002

http post $URL/players name=Alice
http post $URL/players name=Bob
http post $URL/players name=Charlie

http post $URL/games players:='[1,2]' boardSize:=3 winLength:=3
http post $URL/games/1/moves playerId:=1 moveOrder:=0 row:=0 col:=0
http post $URL/games/1/moves playerId:=2 moveOrder:=1 row:=1 col:=0
http post $URL/games/1/moves playerId:=1 moveOrder:=2 row:=0 col:=1
http post $URL/games/1/moves playerId:=2 moveOrder:=3 row:=1 col:=1
http post $URL/games/1/moves playerId:=1 moveOrder:=4 row:=0 col:=2

http post $URL/games players:='[3,1]' boardSize:=5 winLength:=4
http post $URL/games/2/moves playerId:=3 moveOrder:=0 row:=0 col:=0
http post $URL/games/2/moves playerId:=1 moveOrder:=1 row:=1 col:=0
http post $URL/games/2/moves playerId:=3 moveOrder:=2 row:=0 col:=1
http post $URL/games/2/moves playerId:=1 moveOrder:=3 row:=1 col:=1
http post $URL/games/2/moves playerId:=3 moveOrder:=4 row:=0 col:=2
http post $URL/games/2/moves playerId:=1 moveOrder:=5 row:=1 col:=2
http post $URL/games/2/moves playerId:=3 moveOrder:=6 row:=0 col:=3

http $URL/players
