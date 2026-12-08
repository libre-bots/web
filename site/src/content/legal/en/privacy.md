---
title: Privacy policy
description: What the official Libre Bots and this website store about you, why, for how long, and how to see or delete it.
updated: "08-12-2026"
---

This policy explains what the official Libre Bots and this website store about you, why, how long we keep it, and how
you can see it or have it deleted.

## Who is responsible

Libre Bots, the open-source project that builds and runs the official bots, is responsible for the data described
here. Under the GDPR, that makes us the controller.

Write to [privacy@librebots.org](mailto:privacy@librebots.org) with any question about your data or this policy. The
same address takes reports of problems with a bot, including security issues. You can also reach us on our
[Discord server](https://discord.librebots.org/); please don't post personal data there.

## What this policy covers

- The official bots: the ones whose `/info` names Libre Bots as the operator.
- The hub, the service that keeps the official bots' data.
- This website, librebots.org.

The code is open source, so anyone can run their own copy of a bot. A copy someone else runs is their responsibility,
not ours. `/info` and `/privacy` in that copy show who runs it, how to reach them and where their privacy policy is.

## What every bot stores

Each official bot keeps the following in the hub:

- **About each server it is in:** the server's id, the language the bot writes in there, the server's member count,
  and when the bot joined and left the server.
- **About you, while a deletion runs:** when you ask a bot to delete your data, it records your user id and the time
  of the request until the deletion has finished, so that the deletion carries on if the bot restarts.
- **Daily figures:** once a day, the number of servers and members for each bot and for all of them together. These
  rows contain no ids and say nothing about a single server or person.

When something goes wrong, the bots and the hub write an error message to their logs. Such a message can contain the
id of the server, user or message involved.

## What LibreStarboard stores

LibreStarboard copies messages that get enough reactions into a board channel. For that it stores:

- **For each message that reaches the board:** the ids of the message, its channel and its author, the number of
  reactions for and against it, and the ids of its post on the board.
- **For each server:** the starboard settings, such as the board channel, the emojis that count and how posts look,
  and moderators' decisions on single messages, such as freezing one or removing it from the board.
- **Posts still to delete:** the channel and message ids of board posts the bot has yet to delete, for example after
  someone deleted their data.

LibreStarboard never stores the text, images or files of a message. A post on the board is an ordinary Discord message
in the server's board channel, so Discord stores it, not us. When you delete your data, the bot also deletes the posts
of your messages.

## What the bots read but don't store

Discord sends the bots events, and some of them contain personal data. The bots use what they need at that moment and
don't store the rest.

- **Message content:** to build a post, LibreStarboard reads the starred message: its text, author, images, files and
  the message it replies to. If a server turned on re-uploading attachments, the bot downloads the files and uploads
  them to the post, holding them only in memory while it does.
- **Reactions:** to count a message's reactions, LibreStarboard reads who reacted, so that each person counts once. It
  stores only the totals.
- **Server details:** while it runs, a bot keeps in memory what Discord tells it about a server, such as its channels,
  roles, emojis and the members it has seen. This is gone when the bot restarts.

## Why we may do this

The GDPR allows us to use personal data only on a legal basis. We rely on two.

- **To provide the service (Art. 6(1)(b) GDPR).** When a server adds a bot and its members use it, we store what the
  bot needs to do its job: the server's settings, which messages are on its board, and a deletion request until it has
  run.
- **Legitimate interests (Art. 6(1)(f) GDPR).** Some people never chose the bot themselves, such as the author of a
  starred message. For them we rely on the server's interest, and ours, in running the board the server set up. We
  also rely on our legitimate interests to keep error logs so we can fix bugs, to count servers and members so we know
  how the bots are used, and to deliver this website to your browser. We use no more data than that needs, and none
  of it for advertising or profiling.

You can object at any time to uses based on legitimate interests (Art. 21 GDPR); see [Your rights](#your-rights).

## Where your data is stored

The bots, the hub with its database, and this website run on our own server in Germany. The database is stored
encrypted. We use no cloud provider and no other service that processes data for us.

## Who receives your data

Nobody. We don't sell, share or pass on your data, and nobody processes it on our behalf.

Discord is a separate controller. What you do on Discord, including the posts a bot sends there, is covered by
[Discord's privacy policy](https://discord.com/privacy).

## How long we keep it

- **While the bot needs it:** a server's settings and its starboard entries stay as long as the bot is in the server.
- **30 days after a bot leaves a server:** we delete everything the bot stored about that server.
- **Right away when you ask:** when you delete your data or a server owner deletes the server's data with `/privacy`.
  Deleting your data runs in the background and usually takes a few minutes.
- **Deletion requests** are removed as soon as the deletion has finished.
- **Error logs** are kept only as long as we need them to find and fix the error.
- **Daily figures** contain no personal data, and we keep them.
- **If we stop running a bot,** we delete its data.

## Your rights

Under the GDPR you have the right to:

- see the data we hold about you and get a copy of it (Art. 15 and 20),
- have wrong data corrected (Art. 16),
- have your data deleted (Art. 17),
- have its use restricted (Art. 18),
- object to uses based on legitimate interests (Art. 21).

The quickest way is `/privacy` in any of the bots. It shows what the bot stores about you, counted by kind, and offers:

- **Export my data:** a file with everything the bot stores about you.
- **Delete my data:** deletes it in every server after you type your username to confirm. For LibreStarboard this
  includes the board posts of your messages.
- **Delete this server's data:** for the server owner only. It deletes the server's settings and everything else the
  bot stores about the server after the owner types the server's name. The bot's messages stay.

A deletion can't be undone, so export your data first if you want a copy. The [docs](/docs/getting-started/every-bot/#privacy)
explain the command in more detail.

For anything `/privacy` doesn't cover, write to [privacy@librebots.org](mailto:privacy@librebots.org). We may ask you
to confirm from your Discord account that the data is yours.

You also have the right to lodge a complaint with a data protection supervisory authority (Art. 77 GDPR), in
particular in the EU country where you live or work, or where you think the law was broken.

## This website

[//]: # "Access logs: change that item if the reverse proxy starts logging IP addresses."

- **No cookies,** no analytics and no tracking.
- **No requests to other sites:** fonts, images and scripts all come from our own server. Links to Discord and GitHub
  take you to those sites, which have their own privacy policies.
- **The docs' sidebar** remembers which groups you opened in your browser's session storage. It never leaves your
  browser and is gone when you close the tab.
- **Your IP address:** your browser sends it with every request, and our server needs it to send the page back.
- **Access logs:** our server does not record IP addresses in its logs.

## Changes to this policy

The date at the top shows when this policy last changed. We announce important changes on our
[Discord server](https://discord.librebots.org/). Every earlier version is in the
[website's history on GitHub](https://github.com/libre-bots/web/commits/main/site/src/content/legal).
