import { Container, Alert, Stack, Spoiler, Code, Title, Button } from "@mantine/core";
import ErrorImage from "../assets/error.png";

type ErrorDisplayProps = {
  error?: unknown;
  title?: string;
};

function normalizeError(error: unknown): { name: string; message: string; stack?: string } | null {
  if (!error) return null;

  if (error instanceof globalThis.Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  if (typeof error === "string") {
    return {
      name: "Error",
      message: error,
    };
  }

  return {
    name: "Error",
    message: "An unexpected error occurred.",
  };
}

export function ErrorDisplay({ error, title = "Something went wrong!" }: ErrorDisplayProps) {
  const normalized = normalizeError(error);
  return (
    <Container pt={100}>
      <Stack align="center">
        <img width={300} src={ErrorImage} />
        <Title>{title}</Title>
        {normalized && (
          <Alert title={normalized.name} c="uzhBerry">
            <Stack>
              <Code>{normalized.message}</Code>
              <Spoiler hideLabel="Hide" showLabel="Show stack trace" maxHeight={0}>
                <code>{normalized.stack}</code>
              </Spoiler>
            </Stack>
          </Alert>
        )}
        <Button mt="md" component="a" href="/">
          Back to home
        </Button>
      </Stack>
    </Container>
  );
}
