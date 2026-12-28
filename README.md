# Advent of Code 2025

As seems to happen each year, I found myself at the North Pole on December 1st where I discovered that the elves urgently needed my help. This year the elves requested my help with decorating the North Pole after their new-found project management skills revealed that they didn't have enough time to complete it! In day 5 there was a mention of a new inventory management system, so maybe the elves were suffering in the post go-live aftermath a new ERP implementation?

This was the 11th year of Advent of Code, and the first shortened puzzle year with 12 puzzle days instead of 25 as in prior years.

## Highlights

Everybody was waiting for the [piano to drop](https://www.reddit.com/r/adventofcode/comments/1pgnzgy/2025_day_8_part_2_this_time_for_real/) and it finally happened for me on part 2 of [Day 9](#day-9-movie-theater). Solving it felt great, but the thing I'll really remember -- and hopefully get lots of reuse from -- was using HTML canvas to render the output.

## Days

### Day 1: Secret Entrance
The entrance door to the North Pole required a password which was locked in a safe. Helpfully, instructions for opening the safe were posted on a piece of paper nearby. The instructions consisted of a series of rotations like `L66` which meant turn the dial 66 clicks to the left. The dial was numbered 0 - 99 and initially pointed at 50.

#### Part 1
The password wasn't in the safe, it was actually the number of times the rotations caused the dial to land on zero.

#### Part 2
Actually, the password was the number of times any click caused the dial to land on zero.

#### Solution
Initially I started implementing a modulo solution, but decided it would be quicker to implement a simple solution where I moved the dial one click at a time and adjusted when it went left past zero or right past 99. Since this was a day 1 puzzle I was confident the search space would be small and this wouldn't be a problem, which turned out to be correct.

Later I went back and implemented the modulo solution which was very straight-forward for part 1. For part 2 I broke it down into two steps where first I calculated the number of full rotations, and then added one more to the count if the remaining clicks would take the dial past zero again. That created some edge cases where I had to specifically look for the dial ending on zero, turning right but ending lower, or turning left and ending higher (but not when starting from zero!).

#### TIL
In previous years I learned the difference between remainder and modulo and knew that modulo gives the "expected" result when the numerator and denominator have different signs. Turning the dial left past zero produced a negative number, so using modulo correctly calculated the number the dial would wrap-around to. For the `mod` function I grabbed the one-liner definition from [mdn](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Remainder#description).


### Day 2: The Gift Shop
After passing the door and taking the elevator it dumped me out into the gift shop (am I in a theme park???). Here a clerk asked me to find invalid product IDs in their database. Luckily, the invalid IDs all followed a easy-to-identify pattern. The clerk gave me a list of ID ranges to check like `95-115`.

#### Part 1
I needed to Find IDs where digits in the first half were repeated in the seconds half, like `123123` was `123` repeated twice.

#### Part 2
Actually, I needed to find IDs composed of any repeating pattern, like `99` was `9` repeated twice or `121212` was `12` repeated three times.

#### Solution
For part 1 I considered only even-length IDs and used substring to check the first half against the second. For part 2 I started by looking at the first digit and checking if it repeated for the rest of the ID, and if not expanded to include the first 2 digits and checked if it repeated for the rest of the ID, and so on, stopping after the middle of the ID. Some of the IDs were large, but the ranges were small so the search space was small.

#### AoC Copilot
I added an EGDB entry to combine the example all into one line to be consistent with the input. This was more for convenience than necessity since the puzzle called out the difference.


### Day 3: Lobby
I arrived in the lobby but all of the elevators were offline, and even the escalator that went down one floor didn't have power. There were banks of batteries nearby that I could use the power it as long as I could get the right joltage levels. Apparently walking down the unpowered escalator wasn't an option.

#### Part 1
I needed to get the most jolts out of each bank by combining the two highest joltage batteries without changing their relative position. For example bank `811111111111119` produced `89` jolts by combining the `8` and `9`.

#### Part 2
Actually, I needed to turn on 12 batteries in each bank. For example, bank `234234234234278` produced `434234234278` jolts.

#### Solution
For the first part I selected the highest joltage in the first n-1 batteries, and then the highest joltage after it. That way I was guaranteed to get the maximum 2-digit number. I refined that in the second part to repeat the battery selection 12 times, using a sliding window to avoid over-consuming batteries and winding up with too short of a number.

#### TIL
The difference between voltage and volts: voltage is the "quantity" of electrical pressure (a number) and volts is the unit (abbreviated as "V") as in 110V. This is similar to air pressure which can be written as the "quantity" and its unit, like 15 PSI or 103.4 kPa or 1.034 bar. Unlike air pressure voltage is only ever measured in one unit: volts. I applied the same concept to joltage/jolts.


### Day 4: Printing Department
The elves offered to use their forklifts to bust through the back wall to the cafeteria if I could free them up from their task of moving giant paper rolls around. Paper rolls could only be moved when at most four of the eight adjacent spots (including diagonals) contained other paper rolls.

#### Part 1
I needed to identify how many paper rolls were movable.

#### Part 2
Actually, I needed to repeatedly remove paper rolls, potentially freeing up additional rolls until all possible rolls had been moved, and count the total number moved.

#### Solution
This one was really straight-forward. I used the `adjacent` helper function from aoc-copilot utils to get the coordinates of all spots surrounding each paper roll and counted them up. For part 2 I wrapped it in a while loop and iteratively moved rolls until no more could be moved.

#### TIL
The elves were very concerned about decorating, but not about tearing a hole in a wall!


### Day 5: Cafeteria
The elves implemented a new inventory management system that was overly complicated (did the author live through a recent ERP implementation, because if so it might have left some scars...). They were trying to figure out which of their ingredients were fresh and which were spoiled. They had a two-part list where the first section listed ranges of fresh ingredient IDs like `3-5`, and the second section listed the ingredient IDs that were in inventory.

#### Part 1
I needed to count the number of fresh ingredients in inventory by comparing against the fresh ingredient ranges.

#### Part 2
Actually, I needed to count the total number of possible fresh ingredients based on the ranges only.

#### Solution
For part 1 I bounced each ingredient ID against the fresh ranges. For part 2 I had to be careful about overlapping ranges so I sorted the ranges first, then iterated through it, counting the size of each range, but only as much of it wasn't included in a previous range.


### Day 6: Trash Compactor
Apparently, due to excessive enthusiasm on my part, I jumped down a garbage chute into a magnetically sealed garbage smasher. Fortunately, there were some cephalopods there who offered to unseal it while I helped their child with math homework.

#### Part 1
Each problem was arranged as a set of numbers in a column with the addition or multiplication operator at the bottom and I needed to give the sum of the results.

#### Part 2
Actually, the numbers in each group were written vertically with the most significant digit at the top. Redo the homework.

#### Solution
For part 1 I split each row on white space, and since there were no gaps in any of the sub-problems that turned all the numbers into a grid of numbers that were easy to operate on. For part 2 I split the input at each character and then rotated the whole thing 90 degrees counter-clockwise so the top digit became the left-most (most significant) digit for each number.

#### TIL
The answer to the part 2 example is the the same code C3PO uses to disable the trash compactor.


### Day 7: Laboratories
Continuing with poor life choices, I jumped impulsively onto a teleportation pad and found myself in a room with no exit other than another teleportation pad, which was broken. I needed to fix the tachyon manifold to get it working again.

#### Part 1
Tachyone beams entered at the top and moved downwards, splitting when they encountered a splitter. I needed to count how many times the beam was split.

#### Part 2
Actually, this was a <i>quantum</i> tachyon manifold that sent a single tachyon particle downwards, which simultaneously took <i>both</i> the left and right paths when encountering a splitter, splitting time itself into multiple timelines and I needed to count the number of timelines created.

#### Solution
For part 1 I just iterated through the rows, filling in empty space with `|` to keep track of the beam, and counting the number of places where a splitter (`^`) had a beam (`|`) above it. For part 2, DFS worked on the example but never finished on the input so I started working out a different approach by hand. I realized that in place of a beam I could keep a counter of the number of timelines, so
````
.......S.......
...............
````
Became
````
.......S.......
.......1.......
````
Then, when the beam hit the first splitter I could just copy the value to both sides:
````
.......1.......
......1^1......
````
On any row I could sum the counters to calculate how many timelines had been created, like at the first splitter two timelines were created:
````
......1^1...... --> 1 + 1 = 2 timelines created
````
I carried down counter values from above into empty spots below:
````
......1^1......
......1.1......
````
When multiple beams converged the space might already have a value, in which case I needed to add to it. For example, the space between these two splitters sums the timelines coming in from both of them:
````
......1.1......
.....1^2^1.....
````
And in an example like this where the second `3` converges with the `1` above the third splitter results in `4`:
````
...1.4.331.1...
..1^5^434^2^1..
````
That was the complete logic, which yielded the following for the example (using `A` for 10 and `B` for 11):
````
.......S.......
.......1.......
......1^1......
......1.1......
.....1^2^1.....
.....1.2.1.....
....1^3^3^1....
....1.3.3.1....
...1^4^331^1...
...1.4.331.1...
..1^5^434^2^1..
..1.5.434.2.1..
.1^154^74.21^1.
.1.154.74.21.1.
1^2^A^B^B^211^1
1.2.A.B.B.211.1
````
Summing the counts on the last line I confirmed that 40 timelines had been created!
````
1.2.A.B.B.211.1 <-- 1 + 2 + 10 + 11 + 11 + 2 + 1 + 1 + 1 = 40 timelines created
````
I was able to do this in a single pass with no recursion so it was very fast, and I was happy about discovering this method.

#### TIL
Working these kinds of things out on paper is a nice way to approach them.


### Day 8: Playground
The elves had a bunch of junction boxes rigged in the air and wanted to connect them with strings of Christmas lights and provided a list of their x,y,z coordinates.

#### Part 1
I needed to make the 20 closest connections, find the size of the circuits of interconnected junction boxes, and return the product of the size of the three largest.

#### Part 2
Actually I needed to keep connecting junction boxes in order of distance until all of them formed a single circuit, then return the product of multiplying the X coordinates of the last two that were connected.

#### Solution
At first I thought there could be performance issues calculating the distance between every pair of points, but with 1,000 points the number of pairs is just p * (p - 1) / 2 = 1,000 * 999 / 2 = 499,500. For part 1 I used DFS (recursion) to add boxes to circuits, merging circuits as they became interconnected, then sorted to find the largest circuits and performed the multiplication. For part 2 I iteratively connected the next closest set of boxes and used BFS to see if that formed a circuit equal to the total number of boxes, then multipled the X-values.

#### TIL
The Pythagorean theorem can be extended to three dimensions to calculate the distance between two points in (x,y,z) space: distance = SQRT((x1 - x2)^2 + (y1 - y2)^2 + (z1 - z2)^2).


### Day 9: Movie Theater
The elves were swapping out some tiles in the movie theater for red tiles.

#### Part 1
I needed to find the largest rectangle I could make using two red tiles as opposite corners.

#### Part 2
Actually, the tiles were listed in order so that each one was followed by another that was either on the same row or column, and the last tile wrapped around to the first. The tiles between each red tile and the next red tile were green, forming a closed loop. All tile inside of the loop were also green. Tile outside were neither red nor green. I needed to find the largest rectangle using two red tiles as opposite corners that included only red and green tiles.

#### Solution
Brute forcing all combos of red tiles to find the largest rectangle was more than fine for part 1, running in 0.008s. Part 2 on the other hand was a real challenge and my favorite puzzle so far this year.

I wanted to visualize the input, but with the points spanning a nearly 100,000 x 100,000 area I knew I couldn't do it with `console.log` and so I didn't attempt it. First I tried checking every point within each potential rectangle to determine if it was inside the shape, but that took too long. Then I tried caching each point, but that caused OOM errors. A flood fill also resulted in OOM. I finally decided to go back and try to visualize the input again and learned about the HTML canvas element. I created [09draw.html](09draw.html) to do the visualization in the browser and saw the trick to the input: a giant circle with a tunnel boring deep into it from the left side. I theorized that one of the two points defining the back of the tunnel had to be one of the corners of the largest rectangle, so I changed the code to leverage that, which got me the right answer and another star!

After completing the year I came back to this problem because I thought there was probably a way to solve it without exploiting knowledge of the shape. I went back to the earlier approaches and added a couple of optimizations. First, instead of doing a flood fill and caching each point I worked in ranges, so it only took one entry to store a whole series of x-values. Second, I decided to only check if the perimiter of potential rectangles intersected those outside ranges, theorizing that due to the rules of how the points were ordered that there shouldn't be possible to have "bubbles" of outside areas within the shape. This got the answer in about 1.2s and while I was initially happy with it I realized it <i>was</i> possible to have inner bubbles, and this solution wouldn't work.

I started checking around for additional test cases and found this [post](https://www.reddit.com/r/adventofcode/comments/1pvjito/2025_day_9_part_2_why_did_almost_nobody_solve_the/) on Reddit that, sure enough, broke my solution. Not only did my solution break on the cases that had "bubble" type shapes, but it also broke when there were adjacent walls, which were also not excluded by the puzzle description. It also ran really slowly on a couple of the bigger ones, and failed to finish entirely on the biggest one.

Despite already having earned the star, I was interested enough in this puzzle that I wanted to keep improving my solution. I had been watching some of HyperNeutrino's live streams around this time, and so when he got to [day 9](https://www.youtube.com/watch?v=toDrFDh7VNs) I took note. He introduced a concept called `coordinate compression` which I hadn't heard of but is apparently common in leet code type problems, and combined it with another technique called `prefix sum array` which I was already familiar with. I brought back my inside/outside technique of counting walls and applied it to the compressed grid, which calculated the answer for part to in about 0.08s and got all of the additional test cases right. Success!

Original solution available in [aoc2509old.ts](src/aoc2509old.ts) and coordinate compression solution available in [aoc2509.ts](src/aoc2509.ts).

#### TIL
I learned about the HTML canvas element as well as coordinate compression, so this was a really rewarding puzzle!


### Day 10: Factory
TODO

#### Part 1
TODO

#### Part 2
TODO

#### Solution
TODO


### Day 11: Reactor
TODO

#### Part 1
TODO

#### Part 2
TODO

#### Solution
TODO


### Day 12: Christmas Tree Farm
TODO

#### Part 1
TODO

#### Solution
TODO


### Automatic Runner
I wrote [Advent of Code Copilot](https://github.com/jasonmuzzy/aoc-copilot) to automate the process of downloading each puzzle and input, identifying examples and running my solution against them, and submitting the answer after all examples pass.

## License
[MIT](LICENSE)