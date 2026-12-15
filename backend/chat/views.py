from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .models import Message
from .serializers import MessageSerializer


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_message(request):
    receiver_id = request.data.get('receiver')
    content = request.data.get('content')

    if not receiver_id or not content:
        return Response(
            {'error': 'Receiver and content are required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    message = Message.objects.create(
        sender=request.user,
        receiver_id=receiver_id,
        content=content
    )

    serializer = MessageSerializer(message)

    return Response(
        serializer.data,
        status=status.HTTP_201_CREATED
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def chat_history(request, user_id):
    messages = Message.objects.filter(
        sender=request.user,
        receiver_id=user_id
    ) | Message.objects.filter(
        sender_id=user_id,
        receiver=request.user
    )

    messages = messages.order_by('timestamp')

    serializer = MessageSerializer(messages, many=True)

    return Response(serializer.data)