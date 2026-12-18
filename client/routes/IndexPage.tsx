import React from 'react';
import { Button, Container, styled, Typography } from '@mui/material';
import Grid from "@mui/material/Grid";
import Box from "../components/Box";
import Link from "../components/Link";
import { formatCount } from "../helpers/utils";
import { calculateProgress, filterKana, useKanaGameSave } from "./kana/useKanaGame";
import { useVocabTestSave } from "./vocabulary/useVocabTest";

export default function IndexPage() {
  return (
    <StyledIndexPage>
      <Box color="gayming">
        <Typography variant="body1" color="textSecondary" align="justify">
          Welcome! Moe Moe Kanji is a collection of Free and Open Source tools I created
          to help myself during the process of learning Japanese. Maybe you will find
          them useful as well. This website will not recommend you any particular
          method of study, so if you want to learn Japanese and do not know where to start,
          check out guides linked in <Link to="/resources" color="gayming">Resources</Link> page.
        </Typography>
      </Box>
      
      <Grid container spacing={2} columns={{ sm: 1, md: 2, lg: 3 }}>
        <Grid size={1}><KanaBox /></Grid>
        <Grid size={1}><KanjiBox /></Grid>
        <Grid size={1}><VocabularyBox /></Grid>
        <Grid size={1}><GrammarBox /></Grid>
        <Grid size={1}><AnkiWebBox /></Grid>
        <Grid size={1}><ResourcesBox /></Grid>
      </Grid>
    </StyledIndexPage>
  );
}

function KanaBox() {
  const [{ options, results }] = useKanaGameSave();
  const progress = calculateProgress(results, filterKana(options));
  
  let mode = "";
  if(options.hiragana) mode += "H";
  if(options.katakana) mode += "K";
  if(options.dakuten) mode += "D";
  if(options.youon) mode += "Y";
  if(options.extended) mode += "E";
  if(options.obsolete) mode += "O";
  
  return (
    <Box title="Kana Game" watermark="仮名" fullHeight>
      <Typography variant="body1" color="textSecondary" align="justify">
        Learn hiragana and katakana with a memorization game that adapts to your
        progress and focuses on the characters you find hardest.
      </Typography>
      <BottomButton variant="contained" color="secondary" fullWidth component={Link} to="/kana">
        Learn Kana
      </BottomButton>
      {progress > 0 && (
        <BottomText color="textDisabled" variant="body2">
          <span>{Math.floor(progress * 100)}% complete</span>
          <span>{mode}</span>
        </BottomText>
      )}
    </Box>
  );
}

function KanjiBox() {
  return (
    <Box title="Kanji Garden" watermark="漢字" fullHeight>
      <Typography variant="body1" color="textSecondary" align="justify">
        Look up kanji to explore their meanings, components, radicals, and mnemonics.
      </Typography>
      <BottomButton variant="contained" color="secondary" fullWidth component={Link} to="/kanji">
        Look up Kanji
      </BottomButton>
    </Box>
  );
}

function VocabularyBox() {
  const [result] = useVocabTestSave();
  
  return (
    <Box title="Vocabulary" watermark="語彙" fullHeight>
      <Typography variant="body1" color="textSecondary" align="justify">
        Estimate how many Japanese words you know with a quick vocabulary test.
      </Typography>
      <BottomButton variant="contained" color="secondary" fullWidth component={Link} to="/words">
        Check Vocabulary
      </BottomButton>
      {result && (
        <BottomText color="textDisabled" variant="body2">
          <span>{formatCount(result.estimation)} words</span>
          <span>+/- {formatCount(result.error)}</span>
        </BottomText>
      )}
    </Box>
  );
}

function GrammarBox() {
  return (
    <Box title="Grammar" watermark="文法" fullHeight>
      <Typography variant="body1" color="textSecondary" align="justify">
        Get AI-powered grammar lessons on any topic you choose, using vocabulary you
        already know.
      </Typography>
      <BottomButton variant="contained" color="secondary" fullWidth component={Link} to="/grammar">
        Study Grammar
      </BottomButton>
    </Box>
  );
}

function AnkiWebBox() {
  return (
    <Box title="AnkiWeb" watermark="暗記" fullHeight>
      <Typography variant="body1" color="textSecondary" align="justify">
        Connect your AnkiWeb account to estimate your vocabulary based on the progress
        through the decks.
      </Typography>
    </Box>
  );
}

function ResourcesBox() {
  return (
    <Box title="Resources" watermark="教材" fullHeight>
      <Typography variant="body1" color="textSecondary" align="justify">
        Browse a curated list of other resources for studying Japanese.
      </Typography>
      <BottomButton variant="contained" color="secondary" fullWidth component={Link} to="/resources">
        Browse Resources
      </BottomButton>
    </Box>
  );
}


const StyledIndexPage = styled(Container)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const BottomButton = styled(Button)`
  margin-top: auto;
` as typeof Button;

const BottomText = styled(Typography)`
  position: absolute;
  bottom: 0.75rem;
  left: 2rem;
  right: 2rem;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
`;
