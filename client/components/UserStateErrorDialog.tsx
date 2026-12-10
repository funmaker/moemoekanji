import React from "react";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import GitHubIcon from "@mui/icons-material/GitHub";
import { Accordion, AccordionDetails, AccordionSummary, Button, Dialog, DialogActions, DialogContent, DialogTitle, styled, Typography } from "@mui/material";
import useUserSave from "../hooks/useUserSave";
import { qsStringify } from "../../types/api/utils";
import useSSR from "../hooks/useSSR";

export default function UserStateErrorDialog() {
  const SSR = useSSR();
  const { error, resetState } = useUserSave();
  
  if(!error || SSR) return null;
  
  const issueUrl = `https://github.com/funmaker/moemoekanji/issues/new?${qsStringify({
    title: `Error loading saved progress: ${error.message}`,
    body: `### What happened?
The site failed to load my saved progress.

### Error
\`\`\`
${error}
${error.stack || "(no stack trace available)"}
\`\`\`

### Environment
- URL: ${typeof window !== "undefined" ? window.location.href : "unknown"}
- User agent: ${typeof navigator !== "undefined" ? navigator.userAgent : "unknown"}
- Time: ${new Date().toISOString()}`,
  })}`;
  
  return (
    <Dialog open maxWidth="md" fullWidth>
      <DialogTitle>Problem loading your progress</DialogTitle>
      <StyledContent>
        <Typography>
          There was a problem loading your saved progress. It may have been be corrupted or there might
          be a bug on the website. Please consider opening a GitHub issue to let me know and wait for fix.
          You can also reset your current progress to proceed with a clean state.
        </Typography>
        <Accordion square>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>{error.toString()}</Typography>
          </AccordionSummary>
          <ErrorDetails>
            {error.stack || "(no stack trace available)"}
          </ErrorDetails>
        </Accordion>
      </StyledContent>
      <DialogActions>
        <Button component="a" href={issueUrl} target="_blank" rel="noopener noreferrer" color="secondary" startIcon={<GitHubIcon fontSize="small" />}>
          Report Issue
        </Button>
        <Button variant="contained" color="error" onClick={resetState}>
          Reset Progress
        </Button>
      </DialogActions>
    </Dialog>
  );
}

const ErrorDetails = styled(AccordionDetails)`
  font-family: monospace;
  margin: 0;
  max-height: 20vh;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
`;

const StyledContent = styled(DialogContent)`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;
