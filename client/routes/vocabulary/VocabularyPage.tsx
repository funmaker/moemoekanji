import React from "react";
import { Container } from "@mui/material";
import PageHeader from "../../components/layout/PageHeader";
import useVocabTest from "./useVocabTest";
import StepStart from "./StepStart";
import StepInProgress from "./StepInProgress";
import StepEnd from "./StepEnd";

export default function VocabularyPage() {
  const { test, result, onStart, onAnswer } = useVocabTest();
  
  let content;
  if(test.step === "start" || test.step === "loading") content = <StepStart result={result} loading={test.step === "loading"} onStart={onStart} />;
  else if(test.step === "inProgress") content = <StepInProgress state={test} onAnswer={onAnswer} />;
  else content = <StepEnd state={test} onRetake={onStart} />;
  
  return (
    <Container>
      <PageHeader header="Vocabulary" subheader="Estimate how many Japanese words you know." />
      
      {content}
    </Container>
  );
}
