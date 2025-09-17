"use client";
import { useState } from "react";
import QuestionForm from "@/components/QuestionForm";

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState([]);

  const handleSave = (questionData) => {
    setQuestions([...questions, questionData]);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Create Exam Questions</h1>
      <QuestionForm onSave={handleSave} />
      <h2 className="mt-6 text-xl font-semibold">Preview:</h2>
      <pre className="bg-gray-100 p-4 mt-2">{JSON.stringify(questions, null, 2)}</pre>
    </div>
  );
}
