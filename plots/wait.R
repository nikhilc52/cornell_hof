library(tidyverse)
library(dplyr)
library(ggplot2)
library(ggthemes)
library(showtext)

darker_gray="#121212"
dark_gray="#363636"
gray="#727272"
light_gray = "#a3a3a3"
light_gray2 = "#dfdfdf"
lightest_gray ="#e8e8e8"
lightest_gray2 ="#f2f2f2"
red = "#B31B1B"

font_add_google("Libre Franklin")
font = "Libre Franklin"
showtext_auto()

data <- readxl::read_xlsx('data/hof.xlsx')
data <- data |> mutate(donor = replace_na(donor, FALSE))

wait <- data |> 
  group_by(inductee_year) |> 
  filter(!is.na(wait)) |> 
  summarize(total = n(),
            avg_wait = mean(wait))

wait |> ggplot(aes(x=inductee_year, y=avg_wait))+
  geom_point(color=light_gray)+
  geom_smooth(method="lm", se=F, color=red, linewidth=0.5, linetype="dashed")+
  theme_minimal()+
  xlab("")+
  ylab("")+
  annotate("text", x=1975.3, y=60, label=" years", 
           color=dark_gray, family=font, size=4, lineheight=0.6, hjust=0)+
  annotate("text", x=1987, y=37, label="Trend line", 
           color=red, family=font, fontface="italic", size=3.5, lineheight=0.6, hjust=0, angle=-10)+
  annotate("text", x=1990, y=59, label="In 1987, 20 inductees waited 55 years, on average.", 
           color=dark_gray, family=font, size=4, lineheight=0.6, hjust=0)+
  annotate("curve", x=1992, y=57.5, xend = 1987.5, yend=55, curvature=-0.2, 
           arrow=arrow(length=unit(4, "pt")))+
  coord_cartesian(xlim = c(1978, 2026), ylim = c(0, 60), clip="off") +
  labs(
    title="Wait time for Cornell Athletics Hall of Fame inductees, over time",
    subtitle="After graduating, Cornell alumni have waited less to be inducted into the Hall of Fame.",
    #caption="Note: Only includes Cornell graduates, there are 40 non-alumni coaches, trainers, and donors who are also Hall of Famers."
  )+
  theme(plot.title = element_text(family = font, size = 28, 
                                  face = "bold", color = darker_gray, hjust=0), 
        plot.subtitle = element_text(family = font, size = 16, hjust=0), 
        plot.caption = element_text(family = font, size = 10),
        axis.text = element_text(family = font, size = 12, color = dark_gray),
        axis.title = element_text(family = font, size = 12, 
                                  color = darker_gray))

