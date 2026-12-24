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

time <- data |> 
  group_by(inductee_year) |> 
  summarize(total = n(),
            woman = sum(gender=="Woman"),
            pct_woman = woman/total)

time |> ggplot(aes(x=inductee_year, y=pct_woman))+
  geom_point(color=light_gray)+
  geom_smooth(method="lm", se=F, color=red, linewidth=0.5, linetype="dashed")+
  theme_minimal()+
  scale_y_continuous(labels = scales::percent)+
  xlab("")+
  ylab("")+
  annotate("text", x=1975.3, y=0.5, label=" of inductees were women", 
           color=dark_gray, family=font, size=4, lineheight=0.6, hjust=0)+
  annotate("text", x=2001, y=0.25, label="Trend line", 
           color=red, family=font, fontface="italic", size=3.5, lineheight=0.6, hjust=0, angle=22)+
  annotate("text", x=1988, y=0.4, label="In 1993, 4 of 11 inductees were women.", 
           color=dark_gray, family=font, size=4, lineheight=0.6, hjust=0)+
  annotate("curve", x=1991, y=0.39, xend = 1992.5, yend=0.367, curvature=0.3, 
           arrow=arrow(length=unit(4, "pt")))+
  coord_cartesian(xlim = c(1978, 2026), ylim = c(0, 0.5), clip="off") +
  labs(
    title="Women in the Cornell Athletics Hall of Fame, over time",
    subtitle="The percentage of Hall of Fame inductees that are women has been steadily increasing.",
    #caption="Note: Gender classification is determined by sport and gender pronouns."
  )+
  theme(plot.title = element_text(family = font, size = 28, 
                                  face = "bold", color = darker_gray, hjust=0), 
        plot.subtitle = element_text(family = font, size = 16, hjust=0), 
        plot.caption = element_text(family = font, size = 10),
        axis.text = element_text(family = font, size = 12, color = dark_gray),
        axis.title = element_text(family = font, size = 12, 
                                  color = darker_gray))

