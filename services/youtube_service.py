from youtube_transcript_api import YouTubeTranscriptApi
import urllib.parse as urlparse
from urllib.parse import parse_qs

class YouTubeService:
    @staticmethod
    def extract_video_id(url):
        """
        Extracts the video ID from a typical YouTube URL.
        """
        if "youtu.be" in url:
            return url.split("/")[-1]
            
        parsed = urlparse.urlparse(url)
        if "youtube.com" in parsed.netloc:
            return parse_qs(parsed.query).get('v', [None])[0]
            
        return None

    @staticmethod
    def get_transcript(url):
        """
        Gets transcript text from a YouTube video URL.
        """
        video_id = YouTubeService.extract_video_id(url)
        if not video_id:
            return ""
            
        try:
            transcript_list = YouTubeTranscriptApi.get_transcript(video_id)
            text = " ".join([item['text'] for item in transcript_list])
            return text
        except Exception as e:
            print(f"Error fetching YouTube transcript: {e}")
            return ""
