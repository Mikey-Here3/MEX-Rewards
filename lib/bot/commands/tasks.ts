// ============================================
// MEX Rewards Bot - /tasks Command Handler
// ============================================
import { Context, Markup } from "telegraf";
import { findUserByTelegramId } from "@/lib/services/user.service";
import { getAvailableTasks, completeTask } from "@/lib/services/task.service";
import { MESSAGES } from "@/lib/utils/constants";

export async function handleTasks(ctx: Context) {
  try {
    const from = ctx.from;
    if (!from) return;

    const telegramId = from.id.toString();
    const user = await findUserByTelegramId(telegramId);

    if (!user) {
      await ctx.reply(MESSAGES.NOT_REGISTERED());
      return;
    }

    const tasks = await getAvailableTasks(user.id);

    if (tasks.length === 0) {
      await ctx.reply("📋 No tasks available right now. Check back later!");
      return;
    }

    let taskText = "📋 **Available Tasks**\n\nComplete tasks to earn bonus points!\n\n";

    tasks.forEach((task) => {
      const status = task.completed ? "✅" : "⬜";
      const pointsText = task.completed ? "Done!" : `+${task.points} pts`;
      taskText += `${status} ${task.title}\n   ${task.description} (${pointsText})\n\n`;
    });

    const buttons = tasks
      .filter((task) => !task.completed)
      .map((task) =>
        Markup.button.callback(
          `✅ ${task.title} (+${task.points} pts)`,
          `complete_task:${task.id}`
        )
      );

    const keyboard = Markup.inlineKeyboard(buttons.map((btn: any) => [btn]));

    if (buttons.length > 0) {
      taskText += "👇 Tap a button below to complete a task:";
      await ctx.reply(taskText, { ...keyboard, parse_mode: "Markdown" });
    } else {
      taskText += "🎉 You've completed all available tasks!";
      await ctx.reply(taskText, { parse_mode: "Markdown" });
    }
  } catch (error) {
    console.error("Error in /tasks command:", error);
    await ctx.reply(MESSAGES.ERROR());
  }
}

export async function handleTaskCallback(ctx: Context) {
  try {
    if (!ctx.callbackQuery || !("data" in ctx.callbackQuery)) return;
    const from = ctx.from;
    if (!from) return;

    const telegramId = from.id.toString();
    const user = await findUserByTelegramId(telegramId);

    if (!user) {
      await ctx.answerCbQuery("Please register first with /start");
      return;
    }

    const callbackData = ctx.callbackQuery.data;
    const taskId = callbackData.replace("complete_task:", "");
    const result = await completeTask(user.id, taskId);

    if (result.success) {
      await ctx.answerCbQuery(`✅ +${result.pointsEarned} pts!`);
      await ctx.reply(
        `🎉 Task completed: **${result.taskTitle}**\n💰 +${result.pointsEarned} points earned!\n📋 Use /tasks to see remaining tasks.`,
        { parse_mode: "Markdown" }
      );
    } else {
      await ctx.answerCbQuery(result.error || "Could not complete task");
    }
  } catch (error) {
    console.error("Error in task callback:", error);
    if (ctx.callbackQuery) {
      await ctx.answerCbQuery("Something went wrong. Try again.");
    }
  }
}
