library(tidyverse)
library(dplyr)
library(ggplot2)
library(ggthemes)
library(gganimate)
library(showtext)

darker_gray="#121212"
dark_gray="#363636"
gray="#727272"
light_gray = "#dfdfdf"
lightest_gray ="#e8e8e8"
lightest_gray2 ="#f2f2f2"
red = "#B31B1B"

font_add_google("Libre Franklin")
font = "Libre Franklin"
showtext_auto()

data <- readxl::read_xlsx('../hof.xlsx')
data <- data |> mutate(donor = replace_na(donor, FALSE))

box <- data |> 
  filter(!is.na(class_of)) |> 
  group_by(
    class_of, inductee_year
  ) |> 
  tally()

blacked_out <- expand_grid(class_of = 1870:2030, inductee_year = 1970:2030) |> 
  filter(class_of > inductee_year)


box |> 
  ggplot(aes(class_of, inductee_year))+  
  annotate("segment", x = 1862, y = 1978, xend = 2027, yend = 1978, 
           color=lightest_gray, linewidth=2.5)+
  annotate("text", x=1875, y=1978, label="Hall of Fame was created in 1978", color=dark_gray,
           family=font, size=3.2)+
  annotate("segment", x = 1862, y = 2022, xend = 2027, yend = 2022, 
           color=lightest_gray, linewidth=2.5)+
  annotate("text", x=1950, y=2022, label="No selections were made in 2022", color=dark_gray,
           family=font, size=3.2)+
  annotate("text", x=1893, y=2018, label="Winchester Osgood ’93 waited 120\nyears to be inducted posthumously\ninto the Hall of Fame.", 
           color=dark_gray, family=font, size=3.5, lineheight=0.6, hjust=0)+
  annotate("curve", x=1887, y=2015, xend = 1892, yend=2013, curvature=-0.3, 
           arrow=arrow(length=unit(4, "pt")))+
  annotate("text", x=1925, y=2025, label="Gil Halstead ’14 was named the best college\nbasketball player in the nation in 1914.", 
           color=dark_gray, family=font, size=3.5, lineheight=0.6, hjust=0)+
  annotate("curve", x=1920, y=2023, xend = 1915, yend=2021, curvature=0.25, 
           arrow=arrow(length=unit(4, "pt")))+
  annotate("text", x=1995, y=1997.3, label="10 years", 
           color=dark_gray, family=font, size=3.5, lineheight=0.6, hjust=0)+
  annotate("curve", x=1996, y=1996, xend = 1987, yend=1996, curvature=0, 
           arrow=arrow(length=unit(3.5, "pt"), ends="both"))+
  annotate("text", x=1970, y=1974, label="Seven members of the 1957\nundefeated heavyweight\ncrew are inducted.", 
           color=dark_gray, family=font, size=3.5, lineheight=0.6, hjust=0)+
  annotate("curve", x=1965, y=1977, xend = 1957, yend=1984, curvature=0.2, 
           arrow=arrow(length=unit(4, "pt")))+
  annotate("text", x=1940, y=1973, label="Grace Anderson ’44, the most\nsenior woman inductee.\nAll athletes to her right are men.", 
           color=dark_gray, family=font, size=3.5, lineheight=0.6, hjust=0)+
  annotate("curve", x=1941, y=1975, xend = 1944, yend=1978, curvature=-0.4, 
           arrow=arrow(length=unit(4, "pt")))+
  annotate("text", x=2003, y=2029, label="Recent inductees have waited less.", 
           color=dark_gray, family=font, size=3.5, lineheight=0.6, hjust=0)+
  annotate("curve", x=2000, y=2028, xend = 2003, yend=2023, curvature=-0.3, 
           arrow=arrow(length=unit(4, "pt")))+
  #annotate("text", x=1934, y=1976, label="Jerome Holland, ’39, the most senior Black inductee.", 
  #         color=dark_gray, family=font, size=3.5, lineheight=0.6, hjust=0)+
  geom_tile(aes(fill= n), color=gray)+
  geom_tile(data =blacked_out, color="black", fill="black", width=1, height=1)+
  scale_fill_gradient(high = red, low = "white", breaks=c(1, 10), labels=c(1, 10))+
  annotate("text", x=2030, y=1971, label="Athletes cannot be inducted before they graduate, hence this area.",  
           color="white", family=font, size=3.5, lineheight=0.6, hjust=0)+
  #geom_text(aes(label=ifelse(n>1, n, "")))+
  #geom_text(aes(label=class_of))+
  scale_color_identity()+
  scale_x_continuous(breaks = seq(1870, 2030, 10), position = "top",trans="reverse", labels = c(seq(1870, 2020, 10), "                  Class  of "))+
  scale_y_continuous(breaks = seq(1975, 2025, 5), position= "right")+
  annotate("text", x=1871.7, y=2025, label="Inducted in", 
           color=dark_gray, family=font, fontface="bold", size=4.5, lineheight=0.6, hjust=0)+  
  coord_cartesian(xlim = c(2030, 1870), ylim = c(1970, 2027), clip="off") +
  theme_minimal()+
  ylab("")+
  xlab("")+
  labs(
    title="650 Cornell Athletics Hall of Famers, visualized",
    subtitle="Each square is one or more athletes. Darker shades indicate more athletes in a graduate/inductee class.",
    caption="Note: Only includes Cornell graduates, there are 40 non-alumni coaches, trainers, and donors who are also Hall of Famers.",
    fill="Number of athletes"
  )+
  theme(plot.title = element_text(family = font, size = 28, 
                                           face = "bold", color = darker_gray, hjust=0.1), 
        plot.subtitle = element_text(family = font, size = 16, hjust=0.1), 
        plot.caption = element_text(family = font, size = 10),
        axis.text = element_text(family = font, size = 12, color = dark_gray),
        axis.title = element_text(family = font, size = 12, 
                                  color = darker_gray),
        axis.title.x = element_text(hjust=0.02, vjust=-11),
        axis.title.y = element_text(hjust=0, vjust=0, angle=0),
        axis.text.x = element_text(face = c(rep("plain", 15),"bold", "bold")),
        axis.text.y = element_text(face = c(rep("plain", 10), "bold")),
        legend.position = "inside",
        legend.position.inside = c(1, 1.1),
        legend.justification = c(1, 0),
        legend.title.position = "top",
        legend.title = element_text(family = font, size = 10, hjust=0.5, vjust=-.3),
        legend.direction = "horizontal",
        legend.key.height = unit(5, "pt"),
        legend.key.width = unit(20, "pt"),
        legend.frame = element_rect(color=darker_gray, linewidth = .1),
        legend.ticks = element_blank(),
        legend.text = element_text(hjust = c(0,1)))
