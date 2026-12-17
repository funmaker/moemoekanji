import React, { useCallback, useState } from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Button, Checkbox, CheckboxProps, Collapse, Container, Divider, FormControlLabel, LinearProgress, Slider, SliderProps, styled, TextField, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import { css } from "@mui/styled-engine";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { transientOptions } from "../../helpers/utils";
import useOpen from "../../hooks/useOpen";
import PageHeader from "../../components/layout/PageHeader";
import ConfirmDialog from "../../components/ConfirmDialog";
import Box from "../../components/Box";
import useKanaGame, { KanaGameSetOptions, KanaGameOptions } from "./useKanaGame";
import KanaTables from "./KanaTable";

export interface Kana {
  char: string;
  katakana: boolean;
  dakuten: boolean;
  handakuten: boolean;
  youon: boolean;
  obsolete: boolean;
  extended: boolean;
  row: string;
  col: string;
  romaji: string[];
}

export default function KanaPage() {
  const {
    answer, setAnswer,
    results, submit, resetProgress,
    firstTime, failed, progress,
    nextKana, validKana,
    options, setOptions,
  } = useKanaGame();
  
  const [statusOpen, setStatusOpen] = useState(false);
  const { open: resetOpen, onOpen: onResetOpen, onClose: onResetClose } = useOpen();
  
  const onAnswerChange = useCallback((ev: React.ChangeEvent<HTMLInputElement>) => setAnswer(ev.target.value), [setAnswer]);
  const onStatsOpenChange = useCallback((ev: React.SyntheticEvent, expanded: boolean) => setStatusOpen(expanded), [setStatusOpen]);
  
  const onKeyDown = useCallback((ev: React.KeyboardEvent) => {
    if(ev.key === "Enter") submit();
  }, [submit]);
  
  let callToAction = null;
  if(validKana.length === 0) {
    callToAction = (
      <ContinueWrap>
        <Typography>No character set has been selected.</Typography>
        <Typography gutterBottom>Choose first character set:</Typography>
        <OptionsButton value={options.hiragana} flag="hiragana" setOptions={setOptions} label="Hiragana (あ, か, さ, た, ...)" />
        <OptionsButton value={options.katakana} flag="katakana" setOptions={setOptions} label="Katakana (ア, カ, サ, タ, ...)" />
      </ContinueWrap>
    );
  } else if(progress === 1 && options.hiragana && options.katakana && options.dakuten && options.youon) {
    if(!options.hideComplete) {
      callToAction = (
        <ContinueWrap>
          <Typography color="gayming" variant="h3" gutterBottom>Completed!</Typography>
          <Typography>You&apos;ve learned all the standard character sets.</Typography>
          <Typography gutterBottom>Feel free to visit this page again to practice.</Typography>
          <OptionsButton value={options.hideComplete} flag="hideComplete" setOptions={setOptions} label="Hide this message" />
        </ContinueWrap>
      );
    }
  } else if(progress === 1) {
    callToAction = (
      <ContinueWrap>
        <Typography color="gayming" variant="h3" gutterBottom>Completed!</Typography>
        <Typography gutterBottom>Add next character set:</Typography>
        <OptionsButton value={options.hiragana} flag="hiragana" setOptions={setOptions} label="Hiragana (あ, か, さ, た, ...)" />
        <OptionsButton value={options.katakana} flag="katakana" setOptions={setOptions} label="Katakana (ア, カ, サ, タ, ...)" />
        <OptionsButton value={options.dakuten} flag="dakuten" setOptions={setOptions} label="(Han)dakuten (が, ざ, だ, ぱ, ...)" />
        <OptionsButton value={options.youon} flag="youon" setOptions={setOptions} label="Youon (きゃ, しゃ, ちゃ, ...)" />
      </ContinueWrap>
    );
  }
  
  return (
    <Container>
      <PageHeader header="Kana Game" subheader="Write down the name of the displayed character. New characters will be introduced automatically as you progress through the game." />
      
      <GameWrap $attached={!statusOpen}>
        {callToAction}
        <Reading $firstTime={firstTime} $failed={failed}>{(firstTime || failed) && nextKana?.romaji[0]}</Reading>
        <KanaChar>{nextKana?.char || ""}</KanaChar>
        <AnswerInput value={answer} variant="filled" hiddenLabel autoFocus
                     slotProps={{ htmlInput: { autoCapitalize: "off", autoComplete: "off", autoCorrect: "off" } }}
                     onChange={onAnswerChange} onKeyDown={onKeyDown} />
        {/* <Button onClick={learnAll}>Mark Completed</Button> */}
        <ProgressValue color="textDisabled">{Math.floor(progress * 100)}%</ProgressValue>
        <StyledProgress min={0} max={1} value={progress}
                        variant="determinate"
                        color={progress === 1 ? "gayming" : "primary"} />
      </GameWrap>
      
      <Accordion expanded={statusOpen} onChange={onStatsOpenChange}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>Stats</AccordionSummary>
        <AccordionDetails>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse
          malesuada lacus ex, sit amet blandit leo lobortis eget.
        </AccordionDetails>
      </Accordion>
      
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>Settings</AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={1} columns={{ xs: 1, md: 2, lg: 3 }}>
            <OptionsToggle value={options.hiragana} flag="hiragana" setOptions={setOptions} label="Hiragana (あ, か, さ, た, ...)" />
            <OptionsToggle value={options.katakana} flag="katakana" setOptions={setOptions} label="Katakana (ア, カ, サ, タ, ...)" />
            <OptionsToggle value={options.dakuten} flag="dakuten" setOptions={setOptions} label="(Han)dakuten (が, ざ, だ, ぱ, ...)" />
            <OptionsToggle value={options.youon} flag="youon" setOptions={setOptions} label="Youon (きゃ, しゃ, ちゃ, ...)" />
            <OptionsToggle value={options.enterToEnter} flag="enterToEnter" setOptions={setOptions} label="Wait for Enter" />
            <OptionsToggle value={options.showExperimental} flag="showExperimental" setOptions={setOptions} label="Show Experimental Settings" />
          </Grid>
          
          <Collapse in={options.showExperimental}>
            <PaddedDivider />
            <Grid container spacing={1} columns={{ xs: 1, md: 2, lg: 3 }}>
              <OptionsToggle value={options.obsolete} flag="obsolete" setOptions={setOptions} label="Obsolete (𛀁, ゐ, ゑ...)" />
              <OptionsToggle value={options.extended} flag="extended" setOptions={setOptions} label="Extended (ヴ, チェ, フィェ...)" />
            </Grid>
            <OptionsSlider flag="refreshChance" setOptions={setOptions}
                           label="Randomness" leftLabel="Less random revisions" rightLabel="More random revisions"
                           value={options.refreshChance} min={0} max={1} step={0.01} />
            <OptionsSlider flag="difficulty" setOptions={setOptions}
                           label="Difficulty" leftLabel="More repetitions" rightLabel="More new characters"
                           value={options.difficulty} min={0.1} max={10} step={0.02} log />
            <OptionsSlider flag="historyLen" setOptions={setOptions}
                           label="History Length" leftLabel="Faster completion" rightLabel="Slower recovery"
                           value={options.historyLen} min={1} max={30} step={1} valueLabelDisplay="auto" />
          </Collapse>
          
          <PaddedDivider />
          
          <Button variant="text" color="error" onClick={onResetOpen}>Reset Progress</Button>
          <ConfirmDialog header="Reset Progress?"
                         content="Are you sure you want to reset your progress?"
                         confirmColor="error"
                         confirmText="Reset Progress"
                         open={resetOpen} onClose={onResetClose} onConfirm={resetProgress} />
        </AccordionDetails>
      </Accordion>
      
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>Tables</AccordionSummary>
        <AccordionDetails>
          <KanaTables results={results} validKana={validKana} nextKana={nextKana} />
        </AccordionDetails>
      </Accordion>
    </Container>
  );
}

interface OptionsToggleProps extends Omit<CheckboxProps, "size"> {
  label: React.ReactNode;
  value: boolean;
  flag: keyof KanaGameOptions;
  setOptions: KanaGameSetOptions;
  size?: number;
}

function OptionsToggle({ label, value, flag, setOptions, size, ...rest }: OptionsToggleProps) {
  const onToggle = useCallback(() => setOptions(flag, x => !x), [flag, setOptions]);
  
  return (
    <Grid size={size ?? 1}>
      <FormControlLabel label={label}
                        control={<Checkbox checked={value}
                                           onChange={onToggle}
                                           {...rest} />} />
    </Grid>
  );
}

function OptionsButton({ label, value, flag, setOptions, className }: OptionsToggleProps) {
  const onClick = useCallback(() => setOptions(flag, true), [flag, setOptions]);
  
  if(value) return null;
  else return <Button onClick={onClick} className={className}>{label}</Button>;
}

interface OptionsSliderProps extends SliderProps {
  flag: keyof KanaGameOptions;
  setOptions: KanaGameSetOptions;
  label: React.ReactNode;
  leftLabel?: React.ReactNode;
  rightLabel?: React.ReactNode;
  value: number;
  min: number;
  max: number;
  log?: boolean;
}

function OptionsSlider({ flag, setOptions, label, leftLabel, rightLabel, value, min, max, log, ...rest }: OptionsSliderProps) {
  const [override, setOverride] = useState<null | number>(null);
  
  const onChangeCommitted = useCallback((ev: Event | React.SyntheticEvent, value: number | number[]) => {
    if(typeof value !== "number") value = value[0];
    if(log) value = Math.exp(value);
    setOptions(flag, value);
    setOverride(null);
  }, [flag, log, setOptions]);
  
  const onChange = useCallback((ev: Event | React.SyntheticEvent, value: number | number[]) => {
    if(typeof value !== "number") value = value[0];
    setOverride(value);
  }, []);
  
  if(log) {
    min = Math.log(min);
    max = Math.log(max);
    value = Math.log(value);
  }
  
  return (
    <SliderWrap>
      {label}
      <Slider onChange={onChange}
              onChangeCommitted={onChangeCommitted}
              min={min}
              max={max}
              value={override ?? value}
              {...rest} />
      <SliderLabels>
        <Typography variant="body2">{leftLabel}</Typography>
        <Typography variant="body2">{rightLabel}</Typography>
      </SliderLabels>
    </SliderWrap>
  );
}

const GameWrap = styled(Box, transientOptions)<{ $attached?: boolean }>(({ $attached }) => css`
  align-items: center;
  transition: border-radius 0.15s, border-bottom-width 0.15s;
  overflow: hidden;
  border-bottom-width: 0;
  
  ${$attached && css`
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
  `}
`);

const ContinueWrap = styled(Typography)(({ theme }) => css`
  position: absolute;
  top: 2rem;
  left: 2rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  
  button {
    margin-left: -0.5rem;
  }
  
  ${theme.breakpoints.down("sm")} {
    position: static;
    align-self: flex-start;
    margin-bottom: -6rem;
  }
`);

const Reading = styled("div", transientOptions)<{ $firstTime?: boolean; $failed?: boolean }>(({ theme, $firstTime, $failed }) => css`
  display: inline-block;
  text-align: center;
  margin: 1rem 0;
  font-size: 3rem;
  line-height: 1;
  min-height: 1em;
  
  ${$firstTime && css`color: ${theme.palette.primary.main};`}
  ${$failed && css`color: ${theme.palette.error.main};`}
`);

const KanaChar = styled("div")`
  text-align: center;
  font-size: 6rem;
  line-height: 1;
  min-height: 1em;
`;

const AnswerInput = styled(TextField)`
  display: flex;
  margin: 4rem 0 1rem;
  max-width: 20em;
  
  input {
    text-align: center;
    font-size: 150%;
  }
`;

const ProgressValue = styled(Typography)`
  position: absolute;
  bottom: 0.4rem;
  left: 0.2rem;
`;

const StyledProgress = styled(LinearProgress)`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
`;

const PaddedDivider = styled(Divider)`
  margin: 1rem 0;
`;

const SliderWrap = styled("div")`
  margin: 1rem 0;
`;

const SliderLabels = styled("div")`
  display: flex;
  justify-content: space-between;
  margin-top: -0.5rem;
`;
