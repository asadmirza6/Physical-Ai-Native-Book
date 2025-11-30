---
sidebar_position: 3
title: ROS 2 Nodes, Topics, and Services with Examples
---

# ROS 2 Nodes, Topics, and Services with Examples

Having grasped the concept of ROS 2 Nodes and the underlying DDS middleware, let's now explore the primary communication mechanisms that allow these nodes to interact: **Topics**, **Services**, and **Actions**. These primitives form the language through which robot components, from perception systems to motor controllers, communicate their state, requests, and commands.

## Topics: Asynchronous Data Streaming (Publish/Subscribe)

**Topics** are the most common way for nodes to exchange data in a ROS 2 system. They implement a **publish-subscribe (pub/sub)** communication model:
*   **Publishers**: Nodes that send data (messages) to a named topic.
*   **Subscribers**: Nodes that receive data (messages) from a named topic.

This model is inherently asynchronous and one-way, ideal for continuous data streams like sensor readings (camera feeds, LiDAR scans, IMU data), joint states, or robot status updates. For a humanoid robot, topics are vital for broadcasting real-time information about its environment and internal state.

### Python Example: Joint State Publisher & Subscriber

Let's consider a simple scenario: a humanoid robot's internal state (joint angles) needs to be published, and another node subscribes to these updates to, for example, visualize the robot or perform control.

**Publisher Node (`joint_state_publisher.py`):**

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
import math

class JointStatePublisher(Node):

    def __init__(self):
        super().__init__('joint_state_publisher')
        self.publisher_ = self.create_publisher(JointState, 'humanoid/joint_states', 10)
        self.timer = self.create_timer(0.1, self.timer_callback) # 10 Hz
        self.angle = 0.0

    def timer_callback(self):
        msg = JointState()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.name = ['left_shoulder_pitch', 'left_shoulder_roll', 'left_elbow_yaw']
        
        # Simulate a simple oscillation
        self.angle += 0.05
        if self.angle > 2 * math.pi:
            self.angle -= 2 * math.pi
            
        msg.position = [
            math.sin(self.angle),
            0.5 * math.cos(self.angle),
            0.2 * math.sin(self.angle * 2)
        ]
        
        self.publisher_.publish(msg)
        self.get_logger().info(f'Publishing joint states: {msg.position}')

def main(args=None):
    rclpy.init(args=args)
    node = JointStatePublisher()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```
*   **Explanation**: This node publishes `JointState` messages at 10 Hz. It simulates sinusoidal movement for three joints, which could represent an arm.

**Subscriber Node (`joint_state_subscriber.py`):**

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState

class JointStateSubscriber(Node):

    def __init__(self):
        super().__init__('joint_state_subscriber')
        self.subscription = self.create_subscription(
            JointState,
            'humanoid/joint_states',
            self.listener_callback,
            10)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        self.get_logger().info(f'Received joint states: {msg.name} -> {msg.position}')
        # In a real robot, this data would be used for visualization, control, etc.

def main(args=None):
    rclpy.init(args=args)
    node = JointStateSubscriber()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```
*   **Explanation**: This node subscribes to the `humanoid/joint_states` topic and simply logs the received joint state messages.

## Services: Synchronous Request/Response

**Services** implement a **client-server** communication model, designed for synchronous request-response interactions. A client node sends a request to a server node and waits for a response. This is suitable for operations that have a clear start and end, and where the client needs an immediate result.

**Use Cases for Humanoids**:
*   **Inverse Kinematics (IK) Solver**: Client requests joint angles for a desired end-effector pose, server computes and returns.
*   **Motion Plan Generation**: Client requests a path to a target, server computes and returns a trajectory.
*   **System Configuration**: Client requests to change a parameter on a sensor or motor, server applies and confirms.

### Python Example: "Set LED Color" Service

Let's define a service to set an LED color on a humanoid robot's head, for example.

**Service Definition (`SetLedColor.srv` in `srv/` directory of a package):**

```
std_msgs/msg/ColorRGBA color
---
bool success
string message
```

**Server Node (`led_server.py`):**

```python
import rclpy
from rclpy.node import Node
from example_interfaces.srv import AddTwoInts # Replace with your custom service
from std_msgs.msg import ColorRGBA # Example for message type

class LedServiceServer(Node):

    def __init__(self):
        super().__init__('led_service_server')
        self.srv = self.create_service(
            # Replace 'example_interfaces/srv/AddTwoInts' with your custom service type
            # e.g., 'your_robot_msgs/srv/SetLedColor'
            AddTwoInts, # Placeholder
            'set_led_color',
            self.set_color_callback)
        self.get_logger().info('LED Service Server started.')

    def set_color_callback(self, request, response):
        # In a real robot, this would control an actual LED
        # For demonstration, we'll just log the request
        # Assuming request has 'color' attribute of type ColorRGBA
        # For AddTwoInts, it would be request.a, request.b
        
        # Example with a hypothetical ColorRGBA request:
        # self.get_logger().info(f'Setting LED to R:{request.color.r}, G:{request.color.g}, B:{request.color.b}, A:{request.color.a}')
        
        # Placeholder for AddTwoInts example
        response.sum = request.a + request.b
        self.get_logger().info(f'Incoming request: a={request.a}, b={request.b}')
        
        # Hypothetical response for SetLedColor:
        # response.success = True
        # response.message = "LED color updated successfully"
        
        return response

def main(args=None):
    rclpy.init(args=args)
    node = LedServiceServer()
    rclpy.spin(node)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```
*   **Explanation**: The server provides the `set_led_color` service. When a client calls this service, the `set_color_callback` is executed, processing the request and generating a response. (Note: The `AddTwoInts` service is used as a placeholder due to not having `SetLedColor.srv` defined here, but the concept is identical).

**Client Node (`led_client.py`):**

```python
import rclpy
from rclpy.node import Node
from example_interfaces.srv import AddTwoInts # Replace with your custom service
from std_msgs.msg import ColorRGBA # Example for message type

class LedServiceClient(Node):

    def __init__(self):
        super().__init__('led_service_client')
        self.client = self.create_client(
            # Replace 'example_interfaces/srv/AddTwoInts' with your custom service type
            AddTwoInts, # Placeholder
            'set_led_color')
        while not self.client.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service not available, waiting again...')
        self.req = AddTwoInts.Request()

    def send_request(self, r, g, b, a):
        # For hypothetical SetLedColor service
        # self.req.color = ColorRGBA(r=r, g=g, b=b, a=a)
        
        # For AddTwoInts example
        self.req.a = r # Using r as 'a'
        self.req.b = g # Using g as 'b'
        
        self.future = self.client.call_async(self.req)
        rclpy.spin_until_future_complete(self, self.future)
        return self.future.result()

def main(args=None):
    rclpy.init(args=args)
    node = LedServiceClient()
    # Call service with some color values (using AddTwoInts placeholder)
    response = node.send_request(10, 20, 0, 1.0) # r=10, g=20 (a, b for AddTwoInts)
    
    if response is not None:
        node.get_logger().info(f'Service response: Sum = {response.sum}')
        # For hypothetical SetLedColor service:
        # node.get_logger().info(f'Service response: Success = {response.success}, Message = "{response.message}"')
    else:
        node.get_logger().error('Service call failed!')
    
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```
*   **Explanation**: The client creates a request, sends it to the server, and waits for the response.

## Actions: Long-Running Goal-Oriented Tasks

**Actions** represent a client-server communication model for **long-running, goal-oriented tasks** that may provide periodic feedback and can be cancelled. They are built on top of topics and services.

**Structure of an Action**:
*   **Goal**: The request sent by the client (e.g., "Walk 5 meters forward").
*   **Feedback**: Intermediate updates from the server (e.g., "Robot has walked 1 meter", "Obstacle detected").
*   **Result**: The final outcome when the action is complete (e.g., "Goal achieved", "Goal cancelled due to obstacle").

**Use Cases for Humanoids**:
*   **Gait Execution**: Client requests robot to walk to a location, server provides feedback on progress, and returns final status.
*   **Complex Manipulation**: Client requests to pick up an object, server provides feedback on grasping progress, returns success/failure.
*   **Navigation**: Client requests robot to navigate to a target, server provides continuous pose updates, returns arrival status.

### Python Example: "Robot Move" Action (Conceptual)

While a full action server/client implementation is more extensive, here's a conceptual overview of its definition and usage:

**Action Definition (`RobotMove.action` in `action/` directory of a package):**

```
# Goal
float32 target_x
float32 target_y
float32 target_yaw
---
# Result
bool success
string message
---
# Feedback
float32 current_x
float32 current_y
float32 distance_remaining
```

**Client interacts with Action Server**:

```python
# Conceptual Client Interaction
# 1. Create action client
# 2. Send goal (target_x, target_y, target_yaw)
# 3. Receive periodic feedback (current_x, current_y, distance_remaining)
# 4. Receive final result (success, message)
```

## Summary

Topics provide asynchronous data streams, ideal for continuous sensor data and state updates. Services offer synchronous request-response for immediate operations. Actions enable robust communication for long-running, cancellable tasks with continuous feedback. Together, these communication primitives form the robust backbone for building complex and intelligent humanoid robot behaviors in ROS 2.
