library(tidyverse)
library(dplyr)
library(ggplot2)
library(ggthemes)
library(showtext)
library(gt)
library(gtExtras)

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
data <- data |> mutate(donor = ifelse(donor, "Donor", "Non-Donor"))

donors <- data |> 
  mutate(category = ifelse(sports == "Special Category", "special category", "other")) |>
  group_by(category, donor) |> 
  tally() |> 
  pivot_wider(names_from = category,
              values_from = n)

donors |> 
  select(donor, `special category`, other) |> 
  gt() |> 
  cols_label(
    donor="",
    other="Other Categories",
    `special category`="Special Category"
  ) |> 
  cols_align(
    align="center",
    columns = c(`special category`, other)
  ) |> 
  tab_style(
    style = cell_fill(
      color=lightest_gray
    ),
    locations = cells_body(
      columns = c(`special category`, other)
    )
  ) |>
  tab_style(
    style = cell_fill(
      color=red
    ),
    locations = cells_body(
      columns = `special category`,
      rows = donor == "Donor"
    )
  ) |> 
  tab_style(
    style = cell_text(
      color=dark_gray
    ),
    locations = list(cells_body(), cells_column_labels())
  ) |> 
  tab_style(
    style = cell_text(
      color="white"
    ),
    locations = cells_body(
      columns = `special category`,
      rows = donor == "Donor"
    )
  ) |> 
  tab_style(
    style = cell_text(
      color=gray
    ),
    locations = list(cells_body(
      columns=donor
    ), cells_column_labels(columns=c(`special category`, other)))
  ) |> 
  tab_style(
    style = cell_borders(
      sides="all",
      color="white",
      weight=px(2)
    ),
    locations = list(
      cells_body(),
      cells_column_labels(),
      cells_title()
    )
  ) |> 
  text_replace(
    pattern = "13",
    replacement = "13 people",
    locations = cells_body(
      columns = `special category`,
      rows = donor == "Donor"
    )
  ) |> 
  opt_table_font(
    font=list(google_font(name="Libre Franklin"))
  ) |> 
  cols_width(`special category`~px(100),
             other~px(100))
  
