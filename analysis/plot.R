# Run from the project root with Rscript --vanilla analysis/plot.R
library(ggplot2)
suppressPackageStartupMessages(library(plotly))
stem <- "public/data/forebears-2014-v1"
input <- paste0(stem, ".csv")
stopifnot(digest::digest(file = input, algo = "sha256") ==
  "7063b780da7347fdac293276a4a19e31f349e269f69bd0b31fd99f2e9ca340f9")
raw <- read.csv(input, fileEncoding = "UTF-8")
d <- subset(raw, group != "additional")
cols <- c(Villarino="#007E83", Pizarro="#B85B00", Garcia="#BE3C54", Smith="#694AC1", Wang="#1262C1")
places <- unique(d$place_en)
d$surname <- factor(d$surname, levels=names(cols))
d$position <- match(d$place_en, places)
stopifnot(all(table(d$position, d$surname) == 1), length(places) == 11)
base <- ggplot(d, aes(x=position, y=people, group=surname, colour=surname, fill=surname)) +
  scale_colour_manual(values=cols) + scale_fill_manual(values=cols) +
  scale_x_continuous(breaks=seq_along(places), labels=places) +
  theme_minimal(base_size=13) +
  theme(legend.position="top", legend.justification="left", legend.title=element_blank(),
        panel.grid.minor=element_blank(), plot.title=element_text(size=22, face="bold"),
        axis.text.x=element_text(angle=29, hjust=1), plot.margin=margin(20,24,20,20),
        plot.caption=element_text(hjust=0), plot.title.position="plot")
lines <- base + geom_line(linewidth=0.9)
bars <- base + geom_col(position="identity")
# Keep ggplotly's trace geometry and aesthetics. The React view supplies the
# language, tick formatting, hover labels and scale without a hosted R session.
traces <- function(plot) {
  widget <- plotly::ggplotly(plot, tooltip=c("x","y"), width=960, height=400)
  result <- lapply(widget$x$data, function(tr) {
    k <- sub("^[(]([^,]+),.*$", "\\1", as.character(tr$name))
    tr$name <- k
    stopifnot(k %in% names(cols), length(tr$y)==length(places))
    idx <- match(seq_along(places), as.numeric(tr$x))
    values <- as.numeric(tr$y[idx])
    stopifnot(all(values==d$people[d$surname==k]))
    out <- tr[intersect(names(tr), c("name","type","mode","marker","line","x","y"))]
    out$x <- as.numeric(tr$x[idx])
    out$y <- values
    out
  })
  stopifnot(length(result)==length(cols))
  result
}
payload <- list(lines=traces(lines), bars=traces(bars), places=places)
jsonlite::write_json(payload,"src/data/ggplot-2014-v1.json",pretty=TRUE,auto_unbox=TRUE,digits=10)
# Area fills are a visual key. Countries are categories, not a time scale.
paper <- base +
  geom_ribbon(aes(ymin=1, ymax=people), colour=NA, alpha=0.08) +
  geom_line(linewidth=0.85) + geom_point(size=2.6, shape=21, colour="white", stroke=0.5) +
  scale_y_log10(breaks=10^(0:9),labels=scales::label_comma()) +
  labs(title="Five surnames across eleven countries",
       subtitle="Estimated number of bearers in 2014  /  Logarithmic scale",
       x=NULL, y="People", caption=paste0("Source  Forebears surname tables, 2014 estimates  |  Villarino Archive v1\n",
       "Lines link separate countries for comparison. Shading does not represent uncertainty."))
ggsave(paste0(stem,".svg"),paper,width=12.2,height=7.3,device=svglite::svglite,bg="white")
cat("Exported",length(payload$lines),"line and",length(payload$bars),"bar traces from ggplotly.\n")
