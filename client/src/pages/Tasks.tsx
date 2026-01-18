import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, CheckCircle2, Clock, XCircle, Loader2, Plus } from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

export default function Tasks() {
  const { data: tasks, isLoading } = trpc.tasks.list.useQuery();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'processing':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'completed':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'failed':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'processing':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'completed':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'failed':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'medium':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'low':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  const filterTasks = (status?: string) => {
    if (!tasks) return [];
    if (!status) return tasks;
    return tasks.filter(t => t.status === status);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const TaskList = ({ tasks: taskList }: { tasks: typeof tasks }) => (
    <div className="space-y-4">
      {taskList && taskList.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Activity className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-2">No tasks found</p>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first task to get started
            </p>
            <Link href="/tasks/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Task
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        taskList?.map((task) => (
          <Link key={task.id} href={`/tasks/${task.id}`}>
            <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className={`mt-0.5 p-2 rounded-md ${getStatusColor(task.status)}`}>
                    {getStatusIcon(task.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <h3 className="text-lg font-semibold">
                        {task.taskDescription}
                      </h3>
                      <div className="flex gap-2">
                        <Badge variant="outline" className={getPriorityColor(task.priority)}>
                          {task.priority}
                        </Badge>
                        <Badge variant="outline" className={getStatusColor(task.status)}>
                          {task.status}
                        </Badge>
                      </div>
                    </div>
                    {task.voiceTranscription && (
                      <p className="text-sm text-muted-foreground mb-2">
                        🎤 "{task.voiceTranscription}"
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>
                        {task.source === 'voice' ? '🎤 Voice Input' : '✍️ Manual Entry'}
                      </span>
                      <span>•</span>
                      <span>
                        {formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground">
            Manage your voice-activated tasks and workflows
          </p>
        </div>
        <Link href="/tasks/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Task
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">
            All ({tasks?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({filterTasks('pending').length})
          </TabsTrigger>
          <TabsTrigger value="processing">
            Processing ({filterTasks('processing').length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({filterTasks('completed').length})
          </TabsTrigger>
          <TabsTrigger value="failed">
            Failed ({filterTasks('failed').length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <TaskList tasks={tasks} />
        </TabsContent>
        <TabsContent value="pending">
          <TaskList tasks={filterTasks('pending')} />
        </TabsContent>
        <TabsContent value="processing">
          <TaskList tasks={filterTasks('processing')} />
        </TabsContent>
        <TabsContent value="completed">
          <TaskList tasks={filterTasks('completed')} />
        </TabsContent>
        <TabsContent value="failed">
          <TaskList tasks={filterTasks('failed')} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
