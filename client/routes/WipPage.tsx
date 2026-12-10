import React from "react";
import { Container, styled, Typography } from "@mui/material";
import PageHeader from "../components/layout/PageHeader";
import StaticAsset from "../components/StaticAsset";
import Box from "../components/Box";

interface WipPageProps {
  title: string;
}

export default function WipPage({ title }: WipPageProps) {
  return (
    <Container>
      <PageHeader header={title} subheader="Work in Progress" />
      <StyledBox>
        <StaticAsset name="construction_sign" />
        <Typography>This page is not implemented yet. Check back later!</Typography>
        <StaticAsset name="construction_sign" />
      </StyledBox>
    </Container>
  );
}

const StyledBox = styled(Box)`
  margin-top: 8rem;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  
  img {
    width: 94px;
    height: auto;
    image-rendering: crisp-edges;
  }
`;
