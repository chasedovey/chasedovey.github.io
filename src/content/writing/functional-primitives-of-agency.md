---
title: "Functional Primitives of Agency"
description: "Five functions I believe are necessary for agency, and how they can give us a common language for describing and comparing AI agents."
date: 2026-12-14
image: /writing/functional-primitives-of-agency/share.png
imageAlt: "Functional Primitives of Agency. A cycle of input handling, context assembly, decision making and output handling, enclosed by control flow."
---

When a coding agent reads a file, is it sensing or acting?

I'd say both. It acts when it runs the command and senses when it gets the contents back. Now say the agent missed an instruction on the last line of the file and you want to fix it. The first thing I'd want to know is whether it got the whole file. If it did, the next thing I'd want to know is whether the model saw that last line. I can give you the same model, the same file, and the same tool to read it with and still give you two different answers to that second question.

That's a small part of a much bigger problem we have in the AI industry. We want to compare agents, and we haven't agreed on how to describe what we're comparing. A model runs inside a harness, which is everything around it that lets it take in a request, remember things, run tools, and keep going. [Kapoor et al. (2025)](https://arxiv.org/abs/2510.11977) found that changing the scaffold an agent runs in can make a considerable difference to both accuracy and cost. So there's good reason to report the harness alongside the model. How do you report a harness?

[Barbaste et al. (2026)](https://arxiv.org/abs/2609.00006) describe seven subsystems, [Meng et al. (2026)](https://github.com/Gloriaameng/Awesome-Agent-Harness/blob/3f58c5daa8f47a023f68b9ac4c91c66010db095c/README.md) name six responsibilities, and [Bowne-Anderson (2026)](https://www.oreilly.com/radar/stop-overengineering-your-agent-harness/) gets by with five. You can take the same piece of software apart all three ways. I'd like to be able to leave all three lists alone and still compare the things on them.

To do that I think we have to go a level deeper and ask what a system has to do to have agency at all. I'm proposing five **functional primitives of agency**, which are input handling, context assembly, decision making, output handling, and control flow. I believe all five are necessary for agency, whether the agent is a thermostat, a person, or a piece of software. At the very least, I think they give us a common language for comparing what's on those three lists.

A heart and a mechanical pump are built nothing alike, and one can still stand in for the other during surgery because they do the same job. What a part does is its function, and how it's built to do it is its mechanism. If I want to compare the two, I can start with how much blood each moves in a minute. I can ask that question of a pump nobody's built yet.

I'd like to be able to do the same thing with agents. [Rajasekaran (2026)](https://www.anthropic.com/engineering/harness-design-long-running-apps), writing about harnesses built at Anthropic, points out that a component you put in to make up for something a model can't do may get deleted when the next model comes along. If I built my comparison around that component, I have to start over. If I built it around the job, I can ask how well the new model does it and how much of the job is left to the harness.

Starting from function is an old idea and I'm borrowing it. In [*Vision* (1982)](https://people.ciirc.cvut.cz/~hlavac/pub/MiscTextForStudents/1982MarrDavidVisionBook.pdf#page=44), David Marr made the case for understanding what a system computes and why, separately from how it goes about it and what it's built out of. [Sutton (2022)](https://arxiv.org/abs/2202.13252) set out to describe a decision maker in terms people working in psychology, economics, control theory, and neuroscience could agree on. [Sumers et al. (2024)](https://arxiv.org/abs/2309.02427) did something similar for language agents with CoALA. Even the distinction I'm making between taking something in and making sense of it has a long history. You can see it in observe and orient in [Boyd's loop](https://slightlyeastofnew.com/wp-content/uploads/2010/03/essence_of_winning_losing.pdf) and in monitor and analyze in [Kephart and Chess's (2003)](https://jmvidal.cse.sc.edu/library/kephart03a.pdf) account of computer systems that manage themselves.

[Guo et al. (2026)](https://arxiv.org/html/2606.20683v1#S2.T2) come closest to what I'm proposing. Their five are perception, state maintenance, reasoning and decision making, action, and feedback adaptation. Their Table II does something I think is particularly useful. It shows how one mechanism can serve several functions and one function can be spread across several mechanisms.

The difference is where we draw the lines. Guo and colleagues separate observation from context in the harness. At the level of the agent they put taking in the file and selecting what to show the model together under perception. I'd draw a line right where the agent got the file, between input handling and context assembly. I'd also count running the loop as a function in its own right, and I'd expect both distinctions to hold for an agent that's never seen a file or a language model.

To get to the five I start from what an agent is. An agent is a system that senses and acts on its environment over time in pursuit of a goal. There's a part of [Franklin and Graesser's (1996)](https://www.cs.memphis.edu/~franklin/AgentProg.html) definition I particularly like. An agent acts "so as to effect what it senses in the future." If I'm feeling around in the dark for a light switch, the first thing I do when I find it changes how I find everything else in the room.

The goal doesn't have to be the agent's own. You can give a coding agent a job, hunger can send me looking for something to eat, and somebody can build a thermostat to hold a room at a fixed temperature. How much say an agent has in setting its goals is a good question to ask about its autonomy. A goal somebody else set for it still gives it something to pursue.

Because an agent senses, something has to take the signal in. That's input handling. Because it's pursuing a goal, what came in has to bear some relation to what it's trying to accomplish. The same temperature can be too high in one room and too low in the next. Putting the reading beside the temperature I want the room to be is context assembly. Something has to pick what to do about it, which is decision making, and something has to carry that choice out, which is output handling. And if turning on the heat is going to have any bearing on when the heat gets turned off, something has to keep the two connected over time. That's control flow.

I'm calling each one a primitive because I don't think you can take it away and still have an agent, or reduce it to some combination of the other four. I'm also proposing that the list ends there. If you're building a coding agent you'll need a good deal more to make it any good at writing code. What I'm after is the short list it has in common with everything else that has agency.

<figure class="figure"><svg class="fp" role="img" aria-labelledby="fp1-title fp1-desc" viewBox="0 0 480 326" xmlns="http://www.w3.org/2000/svg" style="min-width:0;width:100%;max-width:560px"><title id="fp1-title">The five functional primitives in a coding agent</title><desc id="fp1-desc">One possible path through an agent. Input handling receives information from the environment. Context assembly prepares it for decision making. Output handling carries the choice into the environment, which the agent can sense again. Control flow governs when the work runs, waits, repeats, or ends. Functions may overlap.</desc><defs><marker id="fp-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="ah" d="M0,0 L10,5 L0,10 Z"/></marker></defs><rect class="wrap" x="34" y="6" width="440" height="236" rx="15"/><text x="55" y="36" style="font-size:17px;font-weight:600">Control flow</text><text class="lab" x="452" y="35" text-anchor="end" style="font-size:13px">start, wait, repeat, stop</text><g text-anchor="middle"><rect class="box" x="54" y="58" width="174" height="62" rx="9"/><text x="141" y="95" style="font-size:17px">Input handling</text><rect class="box" x="273" y="58" width="181" height="62" rx="9"/><text x="363.5" y="95" style="font-size:17px">Context assembly</text><rect class="key" x="273" y="157" width="181" height="62" rx="9"/><text x="363.5" y="194" style="font-size:17px">Decision making</text><rect class="box" x="54" y="157" width="174" height="62" rx="9"/><text x="141" y="194" style="font-size:17px">Output handling</text><rect class="env" x="34" y="272" width="440" height="48" rx="10"/><text class="lab" x="254" y="301" style="font-size:15px">ENVIRONMENT</text></g><g class="a" marker-end="url(#fp-a1)"><path d="M228,89 H270"/><path d="M363.5,120 V154"/><path d="M273,188 H231"/><path d="M141,219 V269"/><path d="M34,296 H9 V89 H51"/></g></svg><figcaption>The five functions in one trip around a coding agent's loop. The arrows show one order in which the work can happen. Several of these things can go on at once.</figcaption></figure>

<style>
@media (max-width: 35rem) {
  .prose table:first-of-type thead { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
  .prose table:first-of-type tbody, .prose table:first-of-type tr { display:block; }
  .prose table:first-of-type tr { margin-bottom:1.1rem; }
  .prose table:first-of-type td { display:grid; grid-template-columns:7.5em 1fr; padding:.4rem 0; line-height:1.45; }
  .prose table:first-of-type td:first-child { display:block; font-size:1rem; font-weight:600; }
  .prose table:first-of-type td::before { color:var(--muted); }
  .prose table:first-of-type td:nth-child(2)::before { content:"Thermostat"; }
  .prose table:first-of-type td:nth-child(3)::before { content:"Seedling"; }
  .prose table:first-of-type td:nth-child(4)::before { content:"Person"; }
  .prose table:first-of-type td:nth-child(5)::before { content:"Coding agent"; }
}
</style>

Naming the five is easy enough. The part I'd like us to agree on is where one ends and the next begins.

**Input handling** ends when the system has taken something in. It can come from outside, like a request from a user, from inside, like a reading of how much of its budget an agent has left, or from the result of something it just did. A tool call makes a round trip. Sending the command to read a file is output handling, and getting the contents back is input handling. [Wooldridge and Jennings (1995)](https://www.cs.ox.ac.uk/people/michael.wooldridge/pubs/ker95.pdf) quote a description of a software robot whose sensors include the Unix commands `pwd` and `ls`. The purpose of running `ls` is to find out what's in the directory. Getting that answer still takes a trip out and a trip back.

**Context assembly** is putting together what the decision will rest on. Most of it may have been there before the last thing came in. You asked the agent to fix a bug ten turns ago, the project instructions say how to run the tests, and the last line of the file tells it which ones to run. The agent can have all three and put only two of them in the next model call. Deciding what to keep, what to leave out, and what to go back and get is a good deal of what we do in [context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents).

[Melissa Z. Pan and colleagues (2026)](https://arxiv.org/pdf/2612.05657v1#page=29) ran into almost exactly this problem with an image. In one of their experiments the image tool in Codex returned the image, but the researchers' translation layer kept only the text of tool results when it put the request in the format their gateway expected. The model never saw the image. To find that out you have to follow the image a little farther than the tool call.

**Decision making** is the picking. I can write a rule years in advance and still have to wait for the reading to know which branch it'll take. What does the coding agent do about the last line of the file? It can run the tests, ask you which ones you meant, or do nothing. A language model can make that choice. It can also suggest three ways to do something and leave the picking to a few lines of code. And the same model that picked a tool on one turn can be asked to summarize the conversation for the next. In that second call it's doing some of the work of context assembly.

**Output handling** is carrying the choice out. A model can pick the right command, get every argument right, and still have a permission check turn it down on the way out. I can show you the model's request to run the tests and you still don't know whether a single test ran.

**Control flow** governs when the work starts, what runs when, and whether it goes again or stops. The model can ask for one more turn and run up against a limit, or it can try to end its turn and get sent right back to work.

There's a particularly good example of the second in [Linyue Pan and colleagues' (2026)](https://arxiv.org/html/2603.25723v2#A3) experiments on Terminal-Bench 2.0. In one configuration 66 of 89 runs timed out. In 21 of those 66 the work had already passed the verifier. On one task the model called the tool to say it was done, the controller asked it to check its work and call the tool again, and the model answered `DONE`. As far as the controller was concerned the second call never came, so around they went until the run timed out at an hour.

I can think of three perfectly reasonable answers to when that agent finished. When it got the task right, when it said it was done, and when it quit running. If I'm paying for the hour I'd like to know all three.

The test I use for whether I've drawn a useful line is whether I can get a different failure on either side of it. I can even do that with a thermostat. Say I set the heat to 70°F and the room is at 68. A broken sensor can give the thermostat a reading of 72. The reading can be right and the thermostat can still be working off yesterday's setting of 65. It can have both numbers right and take the wrong branch, take the right branch and have a bad relay, or turn the heat on once and never check again.

Take `if temperature < 70`. The sensor supplies the reading, the condition puts the reading up against the setting, and the branch I take determines what I do about it. The same condition, that the room is below 70, could turn on the furnace in a house or sound an alarm in a greenhouse. I can change what I do about being too cold without changing what I mean by too cold. That's where I'd draw the line between context assembly and decision making, even when I write them both on one line.

I think all five functions are implicit in what an agent does. How easy they are to see has a lot to do with how we built it. Write a `while` loop and I can point to the line of code that makes the thermostat check again. Wire it up so it's always checking and the line of code disappears. I think the function stays.

Here's how I'd draw the same lines in four agents.

| Function | Thermostat | Seedling | Person | Coding agent |
|---|---|---|---|---|
| Input handling | Sense the temperature | Sense blue light | Hear a knock | Receive a tool result |
| Context assembly | Compare it with the setting | Difference in light across the shoot | Place the knock at the front door and recall who's due | Put the result alongside the request and instructions |
| Decision making | Call for heat or leave it off | Which side to grow faster | Decide to answer | Pick a command |
| Output handling | Switch the furnace on | Cells elongate and the shoot bends | Open the door | Run the command |
| Control flow | Keep checking as the room warms and cools | Adjust growth as the shoot bends | Interrupt what you're doing and resume it afterward | Wait for the result, go again, or stop |

Shine blue light on one side of an Arabidopsis seedling and the shoot can bend toward it. Part of how it gets there is that the shaded side grows faster. [Christie et al. (2011)](https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.1001076) describe how the plant redistributes the growth hormone auxin, and [Orbović and Poff (1993)](https://pubmed.ncbi.nlm.nih.gov/12231922/) measured how the two sides grew as the shoot bent and partly straightened again. Where I see a decision is in which side grows faster. That's my reading of the work, and I mean decision in the same sense I do for the thermostat.

Now take the three lists I started with. Say I want to compare how two harnesses keep an agent from running a command it shouldn't, and how they keep it from running all night. Here's where I'd start looking in each author's account. The last row is mine.

| Account | What can keep a command from running? | What can end the run? |
|---|---|---|
| Barbaste et al. | Safety and permissions | Agent loop |
| Meng et al. | Lifecycle hooks | Execution loop |
| Bowne-Anderson | Safety | Loop |
| Function I'd compare | Output handling | Control flow |

A hook lets me run my own code at a particular point in the loop. I can use one for either job. If it holds a command for my approval and suspends the run until I answer, it's doing both. That's why I want to know what somebody did with the hook. Knowing that two harnesses have hooks tells me very little.

In the versions [Barbaste and colleagues examined](https://arxiv.org/pdf/2609.00006v1#page=15), Claude Code and Codex could both end a turn on the model's signal that it was through. Hermes had a check that could send the model back to work if it changed code and hadn't produced fresh evidence that it had checked the change. I'd like to know how often that extra pass catches a mistake, how often it just runs the same tests again, and what I pay for each. I can run the same model on the same set of tasks with the check turned on and off. I can put the check in another harness and do it again. That's a much smaller question than which of the three is the better agent, and one I have some idea how to answer.

If I were arguing against me, I'd start with the thermostat. There are two good objections to it, and the first is that a thermostat has no business being called an agent. [Willison (2025)](https://simonwillison.net/2025/Sep/18/agents/) defines an LLM agent as something that runs tools in a loop to achieve a goal. [Schluntz and Zhang (2024)](https://www.anthropic.com/engineering/building-effective-agents) draw a line between a workflow somebody laid out in advance and an agent that gets to direct its own work. Both are writing about language models, and I can use either definition for the purpose it was written for. I want a definition I can take down the hall to somebody who studies animal behavior. I'd like the two of us to be able to disagree about how a crow picks what to do next and agree on what we mean by picking. And if sensing and acting over time in pursuit of a goal is enough to get in, I don't see how I can leave the thermostat out. Franklin and Graesser let it in, too.

The second objection is harder. Take the code out of my thermostat and put in a strip of two metals that bends as the temperature changes. Where's the context assembly now? For that matter, where's the loop?

Newell and Simon made a point in an early [draft of *Human Problem Solving*](https://iiif.library.cmu.edu/file/Newell_box00020_fld01386_doc0001/Newell_box00020_fld01386_doc0001.pdf#page=15) that's easy to miss when you spend your day writing software. I can write a program that describes what the strip does. That doesn't mean the strip runs my program.

I'd look at what I'd have to do to change the temperature at which the contacts meet. If I can move a contact and have the very same bend close the circuit where it left it open before, I have a pretty good idea where the setting went. What used to be a number I put beside another number is now a distance. I think the job is still there.

Control flow is harder to get at. The strip stays free to respond as the room warms and cools, and there's no point at which it has to decide to go around again. I think keeping that response going continuously is one way of doing the job. Calling the function implicit doesn't settle it, though. I still owe you a way to tell the difference between a function we haven't found yet and one that isn't there.

You can push the other way, too. Why stop at five? What about memory, planning, learning, and feedback? The thermostat gets along without a plan and can go its whole life without learning anything. I think you can make a better case for feedback being necessary. I'd have a hard time explaining how the thermostat regulates the room without it. Follow the heat around once, though, and the result of output handling comes back through input handling and changes the basis for the next decision. I can account for the trip with the five. I'd make the same case for remembering an instruction. If I save it to a file, writing it down is output handling, getting it back is input handling, and deciding how much of it belongs in the next model call is part of context assembly. Learning can change what gets remembered and the thing that does the picking. Where all of that work falls is a question I'm leaving open.

What if the model learns to do something the harness used to do? [Ye et al. (2026)](https://arxiv.org/abs/2609.24974v2) trained models on behavior they got from a more elaborate harness and ran them in a much smaller one. I expect us to keep moving work across that line. If the model learns when to check its work and I get to delete the hook, I can still ask the same question I asked of Hermes. How often does it catch a mistake?

[Brooks (1991)](https://people.csail.mit.edu/brooks/papers/representation.pdf) took issue with dividing a system up by function in the first place. In one of his robots the same sonar readings went to two places at once. One looked for something dead ahead and could send a message to halt. The other worked out which way to turn to get away from the things around it. Even the halt message could be ignored depending on what the part that got it was doing. If I told you the robot had to finish one trip through the boxes in my drawing before it could start another, you'd have me. I can still ask what the robot sensed, what counted as dead ahead, what prompted the request to halt, whether the motors stopped, and when it could move again. I'd take Brooks's advice when I went to build the robot. I'd still use the five to describe how it works.

There are two things I intend to pursue in the research that follows this essay. The first is where the five break down. I'd like to find an agent that can get along without one of them, two of them that turn out to be the same job, or a job agency requires that I can't account for with any of them. Any one of those would change what I'm proposing.

The second brings me back to the last line of the file. I can leave it out of the result the tool sends back, or send the whole file back and leave the line out when I put together the model's context. Either way the model gets exactly the same thing. In one case I have to fix how I read the file and in the other I can read it a hundred more times and still lose the line.

Give engineers the records of those runs, let some use the five and others use the terms they already use, and see how often they agree on where the line went missing. Then let them fix it. I'd put more stock in how often the first thing they changed fixed the problem than in how often they agreed with me on what to call it. If the five don't help with either, the last thing the AI industry needs is one more taxonomy.

I believe these are the five functional primitives of agency. I could be wrong about the thermostat and still have given those engineers a useful way to compare their work. That's the least I'd like to accomplish. I'd like us to be able to build our agents as differently as we please and agree on what we're talking about when we sit down to compare them. If you've found a counterexample, or you'd draw the lines somewhere else, I want to hear it and work on it with you.

*Revised December 16, 2026. [Previous version](https://github.com/chasedovey/chasedovey.github.io/blob/6c566378a99bacc34f59ae91a54ac554ae30d3be/src/content/writing/functional-primitives-of-agency.md).*
