import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, CheckCircle2, Clock, XCircle, GitPullRequest, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { data: tasks, isLoading: tasksLoading } = trpc.tasks.list.useQuery();
  const { data: workflows, isLoading: workflowsLoading } = trpc.workflows.list.useQuery();
  const { data: repositories } = trpc.repositories.active.useQuery();
  const { data: notifications } = trpc.notifications.list.useQuery();

  const recentTasks = tasks?.slice(0, 5) || [];
  const recentWorkflows = workflows?.slice(0, 5) || [];
  const unreadNotifications = notifications?.filter(n => !n.isRead).length || 0;

  const taskStats = {
    total: tasks?.length || 0,
    pending: tasks?.filter(t => t.status === 'pending').length || 0,
    processing: tasks?.filter(t => t.status === 'processing').length || 0,
    completed: tasks?.filter(t => t.status === 'completed').length || 0,
    failed: tasks?.filter(t => t.status === 'failed').length || 0,
  };

  const workflowStats = {
    running: workflows?.filter(w => w.status === 'running').length || 0,
    success: workflows?.filter(w => w.status === 'success').length || 0,
    error: workflows?.filter(w => w.status === 'error').length || 0,
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'processing':
      case 'running':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'completed':
      case 'success':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'failed':
      case 'error':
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
      case 'running':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'completed':
      case 'success':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'failed':
      case 'error':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  if (tasksLoading || workflowsLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor your voice-activated task automation workflow
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{taskStats.total}</div>
            <p className="text-xs text-muted-foreground">
              {taskStats.processing} processing
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{taskStats.completed}</div>
            <p className="text-xs text-muted-foreground">
              Successfully finished
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Workflows</CardTitle>
            <Loader2 className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{workflowStats.running}</div>
            <p className="text-xs text-muted-foreground">
              Currently running
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Repositories</CardTitle>
            <GitPullRequest className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{repositories?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Connected repos
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Tasks</CardTitle>
            <CardDescription>
              Latest voice inputs and manual submissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTasks.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No tasks yet. Create your first task to get started.
                </p>
              ) : (
                recentTasks.map((task) => (
                  <Link key={task.id} href={`/tasks/${task.id}`}>
                    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent cursor-pointer transition-colors">
                      <div className={`mt-0.5 p-1.5 rounded-md ${getStatusColor(task.status)}`}>
                        {getStatusIcon(task.status)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {task.taskDescription}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {task.source === 'voice' ? '🎤 Voice' : '✍️ Manual'} • {formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                      <Badge variant="outline" className={getStatusColor(task.status)}>
                        {task.status}
                      </Badge>
                    </div>
                  </Link>
                ))
              )}
            </div>
            <div className="mt-4">
              <Link href="/tasks">
                <Button variant="outline" className="w-full">
                  View All Tasks
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Recent Workflows */}
        <Card>
          <CardHeader>
            <CardTitle>Workflow Executions</CardTitle>
            <CardDescription>
              n8n workflow processing status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentWorkflows.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No workflow executions yet.
                </p>
              ) : (
                recentWorkflows.map((workflow) => (
                  <div key={workflow.id} className="flex items-start gap-3 p-3 rounded-lg border">
                    <div className={`mt-0.5 p-1.5 rounded-md ${getStatusColor(workflow.status)}`}>
                      {getStatusIcon(workflow.status)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">
                        {workflow.workflowName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {workflow.startedAt && formatDistanceToNow(new Date(workflow.startedAt), { addSuffix: true })}
                      </p>
                      {workflow.cursorAgentId && (
                        <p className="text-xs text-blue-500 mt-1">
                          Cursor Agent: {workflow.cursorStatus}
                        </p>
                      )}
                    </div>
                    <Badge variant="outline" className={getStatusColor(workflow.status)}>
                      {workflow.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4">
              <Link href="/workflows">
                <Button variant="outline" className="w-full">
                  View All Workflows
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common tasks and settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Link href="/tasks/new">
              <Button className="w-full" size="lg">
                Create New Task
              </Button>
            </Link>
            <Link href="/repositories">
              <Button variant="outline" className="w-full" size="lg">
                Manage Repositories
              </Button>
            </Link>
            <Link href="/settings">
              <Button variant="outline" className="w-full" size="lg">
                Configure Settings
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
