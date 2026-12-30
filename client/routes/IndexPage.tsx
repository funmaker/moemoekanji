import React from 'react';
import { Button, Container, styled, Typography } from '@mui/material';
import Grid from "@mui/material/Grid";
import AnkiDialog from "../components/anki/AnkiDialog";
import useAnkiSave, { getUniqueWords } from "../components/anki/useAnkiSave";
import Box from "../components/Box";
import Link from "../components/Link";
import { formatApprox, formatCount } from "../helpers/utils";
import useOpen from "../hooks/useOpen";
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
        <Grid size={1}><AnkiBox /></Grid>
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
        Hiragana and katakana memorization game that adapts to your progress algorithmically.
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
        Kanji explorer/dictionary with meanings, radicals, and mnemonics.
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
        A quick Japanese vocabulary test.
      </Typography>
      <BottomButton variant="contained" color="secondary" fullWidth component={Link} to="/words">
        Check Vocabulary
      </BottomButton>
      {result && (
        <BottomText color="textDisabled" variant="body2">
          <span>{formatApprox(result.estimation)} words</span>
          <span>+/- {formatApprox(result.error)}</span>
        </BottomText>
      )}
    </Box>
  );
}

function GrammarBox() {
  return (
    <Box title="Grammar" watermark="文法" fullHeight>
      <Typography variant="body1" color="textSecondary" align="justify">
        AI-generated grammar exercises on any topic you choose, using vocabulary you already know.
      </Typography>
      <BottomButton variant="contained" color="secondary" fullWidth component={Link} to="/grammar">
        Study Grammar
      </BottomButton>
    </Box>
  );
}

function AnkiBox() {
  const [anki] = useAnkiSave();
  const { open, onOpen, onClose } = useOpen();
  
  return (
    <Box title="AnkiConnect" watermark="暗記" fullHeight>
      <Typography variant="body1" color="textSecondary" align="justify">
        Sync with Anki and import words you have already reviewed.
      </Typography>
      <BottomButton variant="contained" color="secondary" fullWidth onClick={onOpen}>
        {anki ? "Manage Decks" : "Connect Anki"}
      </BottomButton>
      {anki && (
        <BottomText color="textDisabled" variant="body2">
          <span>{formatCount(getUniqueWords(anki).length)} words</span>
          <span>{anki.decks.filter(deck => deck.enabled).length}/{anki.decks.length} decks</span>
        </BottomText>
      )}
      <AnkiDialog open={open} onClose={onClose} />
    </Box>
  );
}

function ResourcesBox() {
  return (
    <Box title="Resources" watermark="教材" fullHeight>
      <Typography variant="body1" color="textSecondary" align="justify">
        Other tools and sites I found useful for studying Japanese.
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
