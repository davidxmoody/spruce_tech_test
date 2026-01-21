#!/usr/bin/env bash

set -ex

# This is a quickly written helper script to get some data into the database.
# The "http" command is from httpie and is just a friendlier version of curl.

URL=http://localhost:3002

http post $URL/players name=Alice
http post $URL/players name=Bob
http post $URL/players name=Charlie

# Alice beats Bob 3 times
for i in {1..4}; do
  GAME_ID=$(http post $URL/games players:='[1,2]' boardSize:=3 winLength:=3 | jq -r .id)
  http post $URL/games/$GAME_ID/moves playerId:=1 moveOrder:=0 row:=0 col:=0
  http post $URL/games/$GAME_ID/moves playerId:=2 moveOrder:=1 row:=1 col:=0
  http post $URL/games/$GAME_ID/moves playerId:=1 moveOrder:=2 row:=0 col:=1
  http post $URL/games/$GAME_ID/moves playerId:=2 moveOrder:=3 row:=1 col:=1
  http post $URL/games/$GAME_ID/moves playerId:=1 moveOrder:=4 row:=0 col:=2
done

# Charlie beats Alice 2 times
for i in {1..2}; do
  GAME_ID=$(http post $URL/games players:='[3,1]' boardSize:=5 winLength:=4 | jq -r .id)
  http post $URL/games/$GAME_ID/moves playerId:=3 moveOrder:=0 row:=0 col:=0
  http post $URL/games/$GAME_ID/moves playerId:=1 moveOrder:=1 row:=1 col:=0
  http post $URL/games/$GAME_ID/moves playerId:=3 moveOrder:=2 row:=0 col:=1
  http post $URL/games/$GAME_ID/moves playerId:=1 moveOrder:=3 row:=1 col:=1
  http post $URL/games/$GAME_ID/moves playerId:=3 moveOrder:=4 row:=0 col:=2
  http post $URL/games/$GAME_ID/moves playerId:=1 moveOrder:=5 row:=1 col:=2
  http post $URL/games/$GAME_ID/moves playerId:=3 moveOrder:=6 row:=0 col:=3
done

# Bob draws with Charlie 1 time
for i in {1..1}; do
  GAME_ID=$(http post $URL/games players:='[2,3]' boardSize:=3 winLength:=3 | jq -r .id)
  http post $URL/games/$GAME_ID/moves playerId:=2 moveOrder:=0 row:=0 col:=0
  http post $URL/games/$GAME_ID/moves playerId:=3 moveOrder:=1 row:=0 col:=1
  http post $URL/games/$GAME_ID/moves playerId:=2 moveOrder:=2 row:=0 col:=2
  http post $URL/games/$GAME_ID/moves playerId:=3 moveOrder:=3 row:=2 col:=0
  http post $URL/games/$GAME_ID/moves playerId:=2 moveOrder:=4 row:=2 col:=1
  http post $URL/games/$GAME_ID/moves playerId:=3 moveOrder:=5 row:=2 col:=2
  http post $URL/games/$GAME_ID/moves playerId:=2 moveOrder:=6 row:=1 col:=0
  http post $URL/games/$GAME_ID/moves playerId:=3 moveOrder:=7 row:=1 col:=1
  http post $URL/games/$GAME_ID/moves playerId:=2 moveOrder:=8 row:=1 col:=2
done

http $URL/players
