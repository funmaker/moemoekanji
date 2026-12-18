import React, { useEffect } from "react";
import { css } from "@mui/styled-engine";
import { Button, styled, Typography } from "@mui/material";
import Grid from "@mui/material/Grid";
import Box from "../../components/Box";
import Link from "../../components/Link";
import EstimateIndicator from "./EstimateIndicator";
import { TEST_LENGTH, VocabTestStateInProgress } from "./useVocabTest";

interface StepInProgressProps {
  state: VocabTestStateInProgress & { estimation: number | null; error: number | null };
  onAnswer: (option: number | null) => void;
}

export default function StepInProgress({ state, onAnswer }: StepInProgressProps) {
  const { words, usedRanks, estimation, error, question: { word, options } } = state;
  const answered = usedRanks.length;
  
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if(event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      
      const number = Number(event.key);
      if(!Number.isInteger(number) || number < 1 || number > options.length + 1) return;
      
      event.preventDefault();
      onAnswer(number <= options.length ? number - 1 : null);
    }
    
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [options, onAnswer]);
  
  return (
    <>
      <Box noBorder>
        <EstimateIndicator estimation={estimation} error={error} total={words.length} />
        
        <Word align="center">{word}</Word>
        
        <Options key={word} container spacing={1} columns={{ xs: 1, md: 2 }}>
          {options.map((option, id) => (
            <Grid key={id} size={1}>
              <OptionButton variant="outlined" color="secondary" fullWidth onClick={() => onAnswer(id)}>{id + 1}. {option}</OptionButton>
            </Grid>
          ))}
          <Grid size={1}>
            <OptionButton variant="text" color="secondary" size="large" fullWidth onClick={() => onAnswer(null)}>{options.length + 1}. I don&apos;t know</OptionButton>
          </Grid>
        </Options>
        
        <Box.ProgressBar label={`${answered}/${TEST_LENGTH}`} min={0} max={TEST_LENGTH} value={answered} />
      </Box>
      
      <Footer variant="body2" color="textSecondary">
        Vocabulary data from <Link to="https://www.edrdg.org/edrdg/licence.html" external>JMdict</Link> (© EDRDG)
        {" "}and <Link to="https://github.com/rspeer/wordfreq" external>wordfreq</Link>, modified,
        {" "}<Link to="https://creativecommons.org/licenses/by-sa/4.0/" external>CC BY-SA 4.0</Link>
      </Footer>
    </>
  );
}

const Word = styled(Typography)(({ theme }) => css`
  margin: 1.5rem 0;
  font-size: 4rem;
  
  ${theme.breakpoints.down("sm")} {
    font-size: 2.5rem;
  }
`);

const Options = styled(Grid)`
  justify-content: center;
`;

const OptionButton = styled(Button)`
  height: 100%;
  min-height: 4.5rem;
  font-weight: 400;
`;

const Footer = styled(Typography)`
  margin-top: 0.5rem;
`;
