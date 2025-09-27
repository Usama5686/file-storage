// components/UserInfo.tsx

"use client";

export default function UserInfo({
  email,
  projectName,
  joined,
}: {
  email: string;
  projectName: string;
  joined: string;
}) {
  return (
    <div className="p-6 bg-white rounded-2xl shadow-md border w-full max-w-lg">
      <h2 className="text-xl font-semibold mb-4">Your Profile</h2>
      <div className="space-y-2 text-gray-700">
        <p>
          <span className="font-semibold">📧 Email:</span> {email}
        </p>
        <p>
          <span className="font-semibold">📁 Project:</span> {projectName}
        </p>
        <p>
          <span className="font-semibold">📅 Joined:</span> {joined}
        </p>
      </div>
    </div>
  );
}
