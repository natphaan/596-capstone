import { Container } from "@mantine/core";
import { notFound } from "next/navigation";

import { ComponentGallery } from "./ComponentGallery";

// Development preview only; the route does not exist in production builds.
export default function ComponentGalleryPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <Container size="md" py="xl">
      <ComponentGallery />
    </Container>
  );
}
