import { dbConnect } from "@/lib/db/mongoose";
import { Event } from "@/models/Event";
import { Contest } from "@/models/Contest";
import { BlogPost } from "@/models/BlogPost";
import { User } from "@/models/User";
import { Message } from "@/models/Message";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Trophy, BookOpen, Users, MessageSquare } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  await dbConnect();

  const [eventsCount, contestsCount, blogPostsCount, usersCount, messages] = await Promise.all([
    Event.countDocuments(),
    Contest.countDocuments(),
    BlogPost.countDocuments(),
    User.countDocuments(),
    Message.find({ isActive: true }).sort({ priority: -1, createdAt: -1 }).limit(5).lean(),
  ]);

  const stats = [
    {
      title: "Total Events",
      value: eventsCount,
      icon: Calendar,
      color: "text-blue-600",
    },
    {
      title: "Total Contests",
      value: contestsCount,
      icon: Trophy,
      color: "text-yellow-600",
    },
    {
      title: "Blog Posts",
      value: blogPostsCount,
      icon: BookOpen,
      color: "text-green-600",
    },
    {
      title: "Users",
      value: usersCount,
      icon: Users,
      color: "text-purple-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Overview of your GUCC v2 admin panel
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Messages Section */}
      {messages.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Messages & Announcements</CardTitle>
            <a
              href="/admin/messages"
              className="text-sm text-blue-600 hover:underline"
            >
              Manage Messages
            </a>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {messages.map((message: { _id: { toString: () => string }; authorName: string; content: string; createdAt: Date; authorImageUrl?: string; title?: string; authorRole?: string }) => (
                <div
                  key={message._id.toString()}
                  className="flex gap-4 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  {message.authorImageUrl ? (
                    <Image
                      src={message.authorImageUrl}
                      alt={message.authorName}
                      width={60}
                      height={60}
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-15 h-15 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="h-8 w-8 text-gray-500" />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-lg">{message.title}</h3>
                      <Badge variant={message.authorRole === "chairperson" ? "default" : "secondary"}>
                        {message.authorRole}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {message.content}
                    </p>
                    <p className="text-xs text-gray-500">
                      — {message.authorName}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <a
              href="/admin/events"
              className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <h3 className="font-semibold mb-2">Manage Events</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Create, edit, and delete events
              </p>
            </a>
            <a
              href="/admin/blog"
              className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <h3 className="font-semibold mb-2">Manage Blog</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Write and publish blog posts
              </p>
            </a>
            <a
              href="/admin/contests"
              className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <h3 className="font-semibold mb-2">Manage Contests</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Add contest results and teams
              </p>
            </a>
            <a
              href="/admin/messages"
              className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <h3 className="font-semibold mb-2">Manage Messages</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Add messages from chairperson and moderators
              </p>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
