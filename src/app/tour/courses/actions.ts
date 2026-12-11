"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/components/forms/Form";
import { currentUser } from "@/lib/auth";
import { NOTE_MAX, parseCourse } from "@/lib/courses";
import { closePoll, nominate, startPoll, unvote, vote, withdraw } from "@/lib/courseVotes";

const PATH = "/tour/courses";

async function member() {
  const user = await currentUser();
  return user && !user.must_change_password ? user : null;
}

const notLoggedIn = { error: "Log in to nominate and vote." };

export async function nominateAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await member();
  if (!user) return notLoggedIn;
  let input: unknown;
  try {
    input = JSON.parse(String(form.get("course") ?? ""));
  } catch {
    return { error: "Something went wrong reading that course." };
  }
  const course = parseCourse(input);
  if ("error" in course) return course;
  const note = String(form.get("note") ?? "").trim().slice(0, NOTE_MAX) || null;
  const result = await nominate(course, note, user.id);
  if ("error" in result) return result;
  revalidatePath(PATH);
  return { message: `${course.name} is on the ballot.` };
}

export async function voteAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await member();
  if (!user) return notLoggedIn;
  const id = Number(form.get("nomination"));
  if (form.get("intent") === "unvote") {
    await unvote(user.id);
  } else {
    if (!Number.isInteger(id)) return { error: "Pick a course." };
    const result = await vote(id, user.id);
    if ("error" in result) return result;
  }
  revalidatePath(PATH);
  return undefined;
}

export async function withdrawAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await member();
  if (!user) return notLoggedIn;
  const id = Number(form.get("nomination"));
  if (!Number.isInteger(id)) return { error: "Pick a course." };
  const result = await withdraw(id, user.id, user.is_admin);
  if ("error" in result) return result;
  revalidatePath(PATH);
  return undefined;
}

export async function closePollAction(): Promise<FormState> {
  const user = await member();
  if (!user?.is_admin) return { error: "Only an admin can close the vote." };
  await closePoll();
  revalidatePath(PATH);
  return { message: "Voting is closed. The results stay on this page." };
}

export async function startPollAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await member();
  if (!user?.is_admin) return { error: "Only an admin can start a vote." };
  const title = String(form.get("title") ?? "").trim().slice(0, 80);
  if (!title) return { error: "Give the vote a name, such as the event it’s for." };
  const result = await startPoll(title, user.id);
  if ("error" in result) return result;
  revalidatePath(PATH);
  return { message: "The new vote is open." };
}
