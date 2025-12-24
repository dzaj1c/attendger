import { ProfessorCourseView } from "@/components/professor/professor-course-view"

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default async function ProfessorCoursePage({ params }: PageProps) {
  const { id } = await params
  return <ProfessorCourseView courseId={id} />
}