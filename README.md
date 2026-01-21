# Spruce tech test

This is an implementation of Tic-Tac-Toe. I ended up going a bit further than originally asked and implemented full online multiplayer functionality (see video).

See below for my thought process around some of the design decisions and how I'd change/refactor it if it were to become a production app.

## Expanded board size

It was left unspecified exactly how the game should play with larger board sizes. I thought it probably wouldn't be very fun to have to make a full line of 15 on a 15x15 board so added a separate "win length" option (ranging from 3 up to the board size).

The result calculation is ideal for a TDD kind of approach so that was how I worked on it.

## Components, design and Tailwind

I decided to keep the visual style intentionally simple and monochrome.

I had no previous experience with Tailwind and used ChatGPT to save time scaffolding most of the major components (modal, scoreboard and name form). It seems similar to plenty of other component libraries I've used though and I could probably give a good guess at how most of the CSS classes are implemented.

The only major thing I added to the regular game was a visual indicator on hover of which symbol was about to be input into a cell.

## State management and queries

I've mostly used Apollo for GraphQL data fetching in the past. I hadn't used SWR before but it looked like a decent similar lightweight library for REST requests.

Most of the data is just polled every second to check for updates. I also included some examples of invalidating/updating the cache based on POST requests.

To save time, I did not include detailed handling of most loading and error states. This would be essential in production and could be implemented with the SWR hook data and custom state when submitting requests.

There isn't much other state to manage and most of it is local to the components that need it (e.g. form/modal state). The main exception is the saved player ID which is stored in the Main component and passed down as necessary. This works fine for now but might not scale well. There's plenty of other options like URL params, context or libraries like Jotai or many others.

## Express server

The server is a simple express server. I mostly used standard REST conventions.

One thing not included here which would be essential for any production app is better input validation and error handling. I included a bit of an example of this in the `/players` POST route but omitted it in the rest.

I've used `zod` and `io-ts` before which are both decent options for using a schema to both validate incoming data as well as providing a TypeScript type for the output.

I would probably also split up the long file with routers or something. Also proper logging and error monitoring would be essential.

## Database

I used SQLite because it's a good option for a small project like this. Most of my production experience is with Postgres though.

Currently it just creates all tables if they don't already exist when it runs. Ideally you would want a proper system for managing migrations. I've previously mostly used a lightweight library that ensured migrations were run in the correct order on app launch. Other options like Atlas also look good.

In terms of the database schema, the `players`, `games` and `game_players` linking table are all relatively straightforward. In production I'd probably also add an `updated_at` column too (with trigger) as it's the kind of thing that can be super useful when debugging stuff.

You asked for it to be made in a way for it to be "expanded for future use cases". One thing I had in mind when originally writing it was that you could have games with more than 2 players. Most of the database structure would still work with this if you refactored the `result` options and added a `symbol` column to the `game_players` table. It could also maybe be made to work with games other than Tic-Tac-Toe if you made the game config and move inputs a bit more generic (maybe JSON blobs would be fine for that).

I decided to store all moves separately in one table. That introduced a bit of complexity in needing to reconstruct the board every time a game is read but it felt better than some alternative like rewriting the entire state whenever one move was made. The validation around the moves data is currently very poor and would need improving. It's currently possible to submit invalid moves via the API and it relies on the frontend behaving nicely. It also unnecessarily makes more round-trips to the database than it needs to right now.

For most kinds of data, I would normally try to design the database schema with enough constraints such that "invalid data" would not be able to be stored. However you probably wouldn't want to do go too far in that direction if it's duplicating the game logic rules in the database schema.

Most of the queries are fairly simple joins. The most complex ones use JSON aggregation and sub-queries. They return data in a nice shape but do start to become a bit hard to read and have the potential to introduce some subtle bugs.

I would also add proper tests. Probably a smaller number for the REST API main routes and then more specific cases for the DB, game board reconstruction and result calculation. I'd also probably refactor to move more of the game logic stuff outside of the DB layer. Also UI test to test the whole thing end-to-end.
