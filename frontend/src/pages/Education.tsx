const Education = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Educational Resources</h1>
        <p className="mt-2 text-gray-600">Learn about cyberbullying, its impacts, and how to stay safe online</p>
      </div>

      <div className="space-y-8">
        {/* What is Cyberbullying */}
        <section className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">What is Cyberbullying?</h2>
          <div className="prose max-w-none">
            <p className="text-gray-700 mb-4">
              Cyberbullying is the use of digital communication tools (such as social media, messaging apps, 
              forums, or gaming platforms) to harass, threaten, embarrass, or target another person. Unlike 
              traditional bullying, cyberbullying can occur 24/7 and reach a wide audience quickly.
            </p>
            <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">Common Forms of Cyberbullying:</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li><strong>Harassment:</strong> Sending repeated, offensive messages</li>
              <li><strong>Flaming:</strong> Online fights using angry, vulgar language</li>
              <li><strong>Exclusion:</strong> Intentionally leaving someone out of online groups or activities</li>
              <li><strong>Outing:</strong> Sharing someone's private information without permission</li>
              <li><strong>Trickery:</strong> Deceiving someone into revealing secrets, then sharing them</li>
              <li><strong>Impersonation:</strong> Creating fake profiles to harm someone's reputation</li>
              <li><strong>Cyberstalking:</strong> Repeated, intense harassment and denigration</li>
            </ul>
          </div>
        </section>

        {/* Psychological Impacts */}
        <section className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Psychological Impacts</h2>
          <div className="prose max-w-none">
            <p className="text-gray-700 mb-4">
              Cyberbullying can have severe and lasting psychological effects on victims. Understanding these 
              impacts is crucial for prevention and support.
            </p>
            <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">Short-term Effects:</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li>Anxiety and stress</li>
              <li>Depression and sadness</li>
              <li>Low self-esteem</li>
              <li>Sleep disturbances</li>
              <li>Academic performance decline</li>
              <li>Social withdrawal</li>
            </ul>
            <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">Long-term Effects:</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li>Chronic depression and anxiety disorders</li>
              <li>Post-traumatic stress disorder (PTSD)</li>
              <li>Substance abuse</li>
              <li>Self-harm and suicidal ideation</li>
              <li>Difficulty forming trusting relationships</li>
              <li>Persistent low self-worth</li>
            </ul>
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mt-4">
              <p className="text-yellow-800">
                <strong>Important:</strong> If you or someone you know is experiencing severe distress or 
                suicidal thoughts, please seek immediate professional help. Contact a mental health professional 
                or crisis hotline in your area.
              </p>
            </div>
          </div>
        </section>

        {/* How to Protect Yourself */}
        <section className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">How to Protect Yourself Online</h2>
          <div className="prose max-w-none">
            <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">Prevention Strategies:</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li><strong>Privacy Settings:</strong> Regularly review and adjust privacy settings on all social media platforms</li>
              <li><strong>Think Before You Post:</strong> Consider the potential impact of your words before sharing</li>
              <li><strong>Don't Share Personal Information:</strong> Keep sensitive details private (address, phone, school, etc.)</li>
              <li><strong>Use Strong Passwords:</strong> Create unique, complex passwords for each account</li>
              <li><strong>Be Selective with Friends:</strong> Only accept friend requests from people you know and trust</li>
              <li><strong>Report and Block:</strong> Use platform tools to report and block harassers</li>
            </ul>
            <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">If You're Being Cyberbullied:</h3>
            <ol className="list-decimal list-inside text-gray-700 space-y-2">
              <li><strong>Don't Respond:</strong> Avoid engaging with the bully, as this often escalates the situation</li>
              <li><strong>Document Everything:</strong> Save screenshots, messages, and evidence of the bullying</li>
              <li><strong>Block the Bully:</strong> Use blocking features to prevent further contact</li>
              <li><strong>Report to Platforms:</strong> Report the behavior to the social media platform or website</li>
              <li><strong>Tell Someone You Trust:</strong> Reach out to parents, teachers, counselors, or friends</li>
              <li><strong>Report to Authorities:</strong> In severe cases, contact law enforcement</li>
              <li><strong>Seek Support:</strong> Consider talking to a mental health professional</li>
            </ol>
            <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">Supporting Others:</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li>Listen without judgment</li>
              <li>Believe and validate their experience</li>
              <li>Encourage them to report the bullying</li>
              <li>Help them document evidence</li>
              <li>Support them in seeking professional help if needed</li>
              <li>Be an upstander, not a bystander</li>
            </ul>
          </div>
        </section>

        {/* Resources */}
        <section className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Additional Resources</h2>
          <div className="prose max-w-none">
            <p className="text-gray-700 mb-4">
              If you need help or want to learn more, consider these resources:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li>National Suicide Prevention Lifeline: 988 (US)</li>
              <li>Crisis Text Line: Text HOME to 741741</li>
              <li>Your school's counseling services</li>
              <li>Local mental health organizations</li>
              <li>Online safety organizations and websites</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Education

