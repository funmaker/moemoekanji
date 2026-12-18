import React from "react";
import { Container, Typography } from "@mui/material";
import Grid from "@mui/material/Grid";
import Box from "../components/Box";
import Link from "../components/Link";
import PageHeader from "../components/layout/PageHeader";

export default function ResourcesPage() {
  return (
    <Container>
      <PageHeader header="Resources" subheader="Other tools and sites I found useful for studying Japanese." />
      
      <Grid container spacing={2} columns={{ xs: 1, lg: 2 }}>
        {resourceGroups.map((group, groupId) => (
          <Grid key={groupId} size={1}>
            <Box title={group.title} watermark={group.watermark} fullHeight>
              {group.resources.map((resource, resId) => (
                <div key={resId}>
                  <Link to={resource.url} external>{resource.name}</Link>
                  <Typography variant="body2" color="textSecondary">{resource.description}</Typography>
                </div>
              ))}
            </Box>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

const resourceGroups = [
  {
    title: "General",
    watermark: "総合",
    resources: [
      {
        name: "TheMoeWay",
        url: "https://learnjapanese.moe/guide/",
        description: "General guide for Japanese language, based on immersion learning.",
      }, {
        name: "Immersion-Based Japanese Learning",
        url: "https://donkuri.github.io/learn-japanese/",
        description: "Good mining setups recommendations and general information about immersion learning.",
      }, {
        name: "DJT Guide",
        url: "https://djtguide.github.io/learn/learnmain.html",
        description: "A collection of guides, recommendations, tools from DJT general.",
      }, {
        name: "Tasumoto's AJATT",
        url: "https://tatsumoto.neocities.org/",
        description: "Another immersion learning based guide, along with software recommendations and other resources.",
      },
    ],
  },
  {
    title: "Grammar",
    watermark: "文法",
    resources: [
      {
        name: "Organic Japanese with Cure Dolly",
        url: "https://www.youtube.com/channel/UCkdmU8hGK4Fg3LghTVtKltQ",
        description: "YouTube channel featuring videos on Japanese grammar.",
      }, {
        name: "Cure Dolly Transcript",
        url: "https://kellenok.github.io/cure-script/about.html",
        description: "Readable version of grammar lessons presented in Cure Dolly's videos.",
      }, {
        name: "Tae Kim's Guide to Learning Japanese",
        url: "https://guidetojapanese.org/learn/",
        description: "An example-driven guide to Japanese grammar.",
      }, {
        name: "Conjugation Cheat-Sheet",
        url: "https://upload.wikimedia.org/wikipedia/commons/6/68/AMB_Japanese_Verbs.pdf?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
        description: "A condensed sheet describing Japanese conjugation.",
      },
    ],
  },
  {
    title: "Tools",
    watermark: "道具",
    resources: [
      {
        name: "Anki",
        url: "https://apps.ankiweb.net/",
        description: "Free, open-source flashcard app that uses spaced repetition to help you remember what you've learned.",
      }, {
        name: "Jiten",
        url: "https://jiten.moe/",
        description: "Difficulty estimation and Anki decks for VNs, anime, manga, novels and other Japanese Media.",
      }, {
        name: "DJT Kana Game",
        url: "https://djtguide.github.io/learn/kana.html",
        description: "The primary inspiration for this page's Kana Game",
      },
    ],
  },
  {
    title: "Community",
    watermark: "交流",
    resources: [
      {
        name: "/djt/ - Daily Japanese Thread",
        url: "https://boards.4chan.org/int/djt",
        description: "General thread for these studying the Japanese language on 4chan /int/ board.",
      }, {
        name: "r/LearnJapanese",
        url: "https://www.reddit.com/r/LearnJapanese/",
        description: "A subreddit for questions, advice, and study resources.",
      }, {
        name: "Japanese Language Stack Exchange",
        url: "https://japanese.stackexchange.com/",
        description: "Question-and-answer site for Japanese language learners.",
      },
    ],
  },
];
