import * as React from "react";
import { Container, Stack } from "@timmbr/ui";
import { resolveLandingPage } from "./page.helper";

export default async function ShellPage() {
  const { hero, body } = await resolveLandingPage();

  return (
    <>
      {hero}
      <Container maxWidth="2xl" padded>
        <Stack gap={8} className="w-full pb-16">
          {body}
        </Stack>
      </Container>
    </>
  );
}
