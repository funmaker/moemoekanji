import React from "react";
import { Button, styled, Typography } from "@mui/material";
import Box from "../../components/Box";
import EstimateIndicator from "./EstimateIndicator";
import { VocabTestResult } from "./useVocabTest";

interface StepStartProps {
  result: VocabTestResult | null;
  loading: boolean;
  onStart: () => void;
}

export default function StepStart({ result, loading, onStart }: StepStartProps) {
  return (
    <>
      {result && (
        <Box>
          <EstimateIndicator estimation={result.estimation} error={result.error} total={result.total} />
        </Box>
      )}
      <Box>
        <Typography color="textSecondary">
          You will be shown a series of Japanese words, from very common to rare ones.
          For each of them, choose the correct meaning from the given answers. Your
          vocabulary size is then estimated based on how common the words you know are.
        </Typography>
        <Typography color="textSecondary">
          Words are written the way you would usually see them, without furigana.
          If you do not know a word, do not guess, as your luck is not a part of
          this test.
        </Typography>
        <Typography color="textSecondary">
          The test covers 15,000 common words, excluding grammar and words written
          in katakana. Treat the result as a rough estimate rather than an exact number.
          You can retake this test at any point.
        </Typography>
        <StartButton variant="contained" color="secondary" size="large" onClick={onStart} loading={loading}>Start Test</StartButton>
      </Box>
    </>
  );
}

const StartButton = styled(Button)`
  align-self: center;
`;
