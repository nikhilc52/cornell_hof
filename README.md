# The Cornell Athletics Hall of Fame is Broken

> The Cornell Athletics Hall of Fame was created in 1978, to honor the “achievements of the college’s outstanding individual student-athletes, coaches and supporters who have enhanced and reinforced the University’s commitment to athletic excellence.”
>
> In the nearly 50 years since its inception, the 650 Cornellian inductees tell a story of misogyny, corruption, and bias.

Read more in the corresponding article, which describes the many faults of the Hall of Fame, [here](https://nikhilc52.github.io/cornell_hof/).


## Background

To put together the main dataset, I used [BeautifulSoup](https://beautiful-soup-4.readthedocs.io/en/latest/) to scrape the [Cornell Athletics Hall of Fame](https://cornellbigred.com/honors/hall-of-fame) landing page and each of the 690 inductees' individual pages. I then manually checked each of the 106 “Special Category” athletes' bios for mentions of donations, data which I used in a few of the charts.

The article website is built from vanilla HTML, CSS, and TypeScript. Each of the static visualizations was created in R using the [tidyverse](https://tidyverse.org/) package collection (and [gt](https://gt.rstudio.com/) for tables). Most visualizations were inspired by the [New York Times](https://www.nytimes.com/2023/07/26/learning/over-75-new-york-times-graphs-for-students-to-analyze.html)' style, though the interactive chart was based upon Jon Bois' "[scorigami](https://nflscorigami.com/)." The front cover was arranged in Google Drawings with original artwork from Hall of Fame website.

---

##### All content written, coded, and arranged by Nikhil Chinchalkar.

##### No Generative AI was used in the making of this project.
