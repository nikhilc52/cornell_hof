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

bars <- data |> 
  separate_longer_delim(genderless_sports, ",") |> 
  mutate(genderless_sports = trimws(genderless_sports)) |> 
  group_by(genderless_sports, as.factor(gender), .drop=FALSE) |> 
  summarize(n=n()) |>
  group_by(genderless_sports) |> 
  mutate(total = sum(n)) |> 
  rename("gender"="as.factor(gender)")


bars |> ggplot(aes(y=reorder(factor(genderless_sports), n), x=n, fill=gender))+
  geom_bar(stat="identity")+
  geom_text(aes(label=ifelse(gender=="Man",total, "")),family=font, size=3.5, hjust=-0.3, position = position_stack(vjust=1))+
  geom_text(aes(label=ifelse(gender=="Woman" & total-n >2 & n>0, n, "")),family=font, size=3.5, hjust=-0.2, position = position_stack(vjust=1))+
  theme_minimal()+
  scale_x_continuous(breaks = seq(0, 150, 25), position = "bottom", labels = c(seq(0, 125, 25), "                     150 athletes"))+
  ylab("")+
  xlab("")+
  labs(
    title="Cornell Athletics Hall of Famers, by sport",
    subtitle="Of the 690 athletes, coaches, and donors, 80% are men.",
    #caption="Note: \"Special Category\" denotes a donor, coach, or athletic director. Overlaps between categories may make bars sum to over 690.",
    fill=""
  )+
  scale_fill_manual(values=c("#a3a3a3CC", "#B31B1BE6"), labels=c("Men", "Women"))+
  theme(plot.title = element_text(family = font, size = 28, 
                                  face = "bold", color = darker_gray, hjust=0), 
        plot.subtitle = element_text(family = font, size = 16, hjust=0), 
        plot.caption = element_text(family = font, size = 10),
        #axis.text.x = element_text(face = c(rep("plain", 6),"bold")),
        axis.text = element_text(family = font, size = 12, color = dark_gray),
        axis.title = element_text(family = font, size = 12, 
                                  color = darker_gray),
        axis.title.x = element_text(hjust=0),
        axis.title.y = element_text(hjust=0, vjust=0, angle=0),
        legend.position = "inside",
        legend.position.inside = c(1, 1),
        legend.justification = c(1, 0),
        legend.key.height = unit(15, "pt"),
        legend.key.width = unit(25, "pt"),
        legend.text = element_text(family = font, size=12))
