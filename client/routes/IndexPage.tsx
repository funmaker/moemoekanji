import React from 'react';
import { Button, Container, styled, Typography } from '@mui/material';
import Grid from "@mui/material/Grid";
import Box from "../components/Box";
import Furigana from "../components/Furigana";
import Link from "../components/Link";

export default function IndexPage() {
  return (
    <StyledIndexPage>
      <Box color="gayming">
        <Typography variant="h3" component="h1" align="center">
          <Furigana under="Moe Moe Kanji" serif weight={700}>萌[も]え 萌[も]え 漢[かん] 字[じ]</Furigana>
        </Typography>
        <Typography variant="body1" color="textSecondary" align="justify">
          Welcome! Moe Moe Kanji is a collection of tools I created to help myself during
          the process of learning Japanese. Maybe you will find them useful as well.
          This website will not recommend you any particular method of study, so if you
          want to learn Japanese and do not know where to start, check out guides linked
          in <Link to="/resources" color="gayming">Resources</Link> page.
        </Typography>
      </Box>
      
      <Grid container spacing={2} columns={{ sm: 1, md: 2, lg: 3 }}>
        <Grid size={1}>
          <Box title="Kana Game" watermark="仮名">
            <Typography variant="body1" color="textSecondary" align="justify">
              Learn hiragana and katakana with a memorization game that adapts to your
              progress and focuses on the characters you find hardest.
            </Typography>
            <BottomButton variant="contained" color="secondary" fullWidth component={Link} to="/kana">
              Learn Kana
            </BottomButton>
          </Box>
        </Grid>
        <Grid size={1}>
          <Box title="Kanji Garden" watermark="漢字">
            <Typography variant="body1" color="textSecondary" align="justify">
              Look up kanji to explore their meanings, components, radicals, and mnemonics.
            </Typography>
            <BottomButton variant="contained" color="secondary" fullWidth component={Link} to="/kanji">
              Explore Kanji
            </BottomButton>
          </Box>
        </Grid>
        <Grid size={1}>
          <Box title="Vocabulary" watermark="語彙">
            <Typography variant="body1" color="textSecondary" align="justify">
              Estimate how many Japanese words you know with a quick vocabulary test.
            </Typography>
            <BottomButton variant="contained" color="secondary" fullWidth component={Link} to="/words">
              Check Vocabulary
            </BottomButton>
          </Box>
        </Grid>
        <Grid size={1}>
          <Box title="Grammar" watermark="文法">
            <Typography variant="body1" color="textSecondary" align="justify">
              Get AI-powered grammar lessons on any topic you choose, using vocabulary you
              already know.
            </Typography>
            <BottomButton variant="contained" color="secondary" fullWidth component={Link} to="/grammar">
              Study Grammar
            </BottomButton>
          </Box>
        </Grid>
        <Grid size={1}>
          <Box title="AnkiWeb" watermark="暗記">
            <Typography variant="body1" color="textSecondary" align="justify">
              Connect your AnkiWeb account to estimate your vocabulary based on the progress
              through the decks.
            </Typography>
          </Box>
        </Grid>
        <Grid size={1}>
          <Box title="Resources" watermark="教材">
            <Typography variant="body1" color="textSecondary" align="justify">
              Browse a curated list of other resources for studying Japanese.
            </Typography>
            <BottomButton variant="contained" color="secondary" fullWidth component={Link} to="/resources">
              Browse Resources
            </BottomButton>
          </Box>
        </Grid>
      </Grid>
    </StyledIndexPage>
  );
}

const StyledIndexPage = styled(Container)`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const BottomButton = styled(Button)`
  margin-top: auto;
` as typeof Button;
