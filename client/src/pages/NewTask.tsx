import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function NewTask() {
  const [, setLocation] = useLocation();
  const [taskDescription, setTaskDescription] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  
  const createTask = trpc.tasks.create.useMutation({
    onSuccess: (data) => {
      toast.success("Task created successfully!");
      setLocation(`/tasks/${data.id}`);
    },
    onError: (error) => {
      toast.error(`Failed to create task: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskDescription.trim()) {
      toast.error("Please enter a task description");
      return;
    }

    createTask.mutate({
      taskDescription: taskDescription.trim(),
      priority,
      source: "manual",
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create New Task</h1>
        <p className="text-muted-foreground">
          Manually submit a task for processing through the automation workflow
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Task Details</CardTitle>
          <CardDescription>
            Enter the task you want to delegate to the AI assistant
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="description">Task Description *</Label>
              <Textarea
                id="description"
                placeholder="e.g., Add a dark mode toggle to the landing page"
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                rows={4}
                required
              />
              <p className="text-xs text-muted-foreground">
                Describe what you want the AI assistant to do. Be specific and clear.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select value={priority} onValueChange={(value: "low" | "medium" | "high") => setPriority(value)}>
                <SelectTrigger id="priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-4">
              <Button
                type="submit"
                disabled={createTask.isPending}
                className="flex-1"
              >
                {createTask.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Task"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/tasks")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
              1
            </div>
            <div>
              <h4 className="font-medium mb-1">Task Created</h4>
              <p className="text-sm text-muted-foreground">
                Your task is saved and queued for processing
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
              2
            </div>
            <div>
              <h4 className="font-medium mb-1">n8n Workflow</h4>
              <p className="text-sm text-muted-foreground">
                The task is sent to n8n for analysis with OpenAI and logged in Notion
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
              3
            </div>
            <div>
              <h4 className="font-medium mb-1">Cursor Agent</h4>
              <p className="text-sm text-muted-foreground">
                Cursor Cloud Agent executes the code changes in your repository
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
              4
            </div>
            <div>
              <h4 className="font-medium mb-1">Pull Request</h4>
              <p className="text-sm text-muted-foreground">
                A PR is created with the changes, ready for your review
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
